import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { createStore } from '../desktop/store.js';
import { newState, startSession, submitAnswer } from '../src/engine.js';

async function fixture(t) {
  const root = path.resolve('artifacts', 'store-tests');
  await mkdir(root, { recursive: true });
  const directory = await mkdtemp(path.join(root, 'profiles-'));
  t.after(() => {
    if (!directory.startsWith(root + path.sep)) throw new Error('Unsafe test cleanup path.');
    return rm(directory, { recursive: true, force: true });
  });
  return { directory, store: createStore(directory), file: path.join(directory, 'progress.json') };
}
const learner = name => ({ ...newState(), profile: { name, ageBand: 'adult' } });
const details = name => ({ name, ageBand: 'adult' });
const card = { id: 'math-one', subject: 'math', topicId: 'addition', answer: '4', accepted: [], explanation: 'Two plus two makes four.' };
const practicing = name => submitAnswer(startSession(learner(name), [card], { subject: 'math', date: '2026-10-26' }), [card], '4', { date: '2026-10-26' });

test('owner reports read other learners from disk and reject non-owner or stale requests',async t=>{
  const {directory,store}=await fixture(t);
  await store.save(learner('Owner'),null);
  const ownerId=(await store.load()).account.activeProfileId;
  const child=await store.createProfile({name:'Young learner',ageBand:'preschool'});
  const childId=child.account.activeProfileId;
  await assert.rejects(store.reportCards(childId),/owner/i);
  await store.switchProfile(ownerId);
  await assert.rejects(store.reportCards(childId),/changed/i);
  const reports=await createStore(directory).reportCards(ownerId);
  assert.equal(reports.learners.length,1);
  assert.equal(reports.learners[0].id,childId);
  assert.equal(reports.learners[0].report.completedSessions,0);
  await assert.rejects(store.reportCards(undefined),/changed/i);
});

test('legacy migration preserves the exact original permanently and persists the profile ID', async t => {
  const { directory, file } = await fixture(t);
  const legacy = practicing('Original');
  const original = JSON.stringify(legacy, null, 4) + '\n';
  await writeFile(file, original);
  const store = createStore(directory);
  const loaded = await store.load();
  assert.deepEqual(loaded.state, legacy);
  assert.equal(loaded.account.profiles.length, 1);
  const id = loaded.account.activeProfileId;
  assert.equal(JSON.parse(await readFile(file, 'utf8')).version, 2);
  await store.save(learner('Changed'), id);
  await store.save(learner('Changed again'), id);
  const snapshots = (await readdir(directory)).filter(name => name.startsWith('progress.before-migration-'));
  assert.equal(snapshots.length, 1);
  assert.equal(await readFile(path.join(directory, snapshots[0]), 'utf8'), original);
  assert.equal((await createStore(directory).load()).account.activeProfileId, id);
});

test('profile switching preserves independent state and rejects a stale queued save', async t => {
  const { directory, store, file } = await fixture(t);
  const first = await store.createProfile(details('First'));
  const firstId = first.account.activeProfileId;
  const working = practicing('First');
  await store.save(working, firstId);
  const second = await store.createProfile(details('Second'));
  const secondId = second.account.activeProfileId;
  const before = await readFile(file, 'utf8');
  await assert.rejects(store.save(working, firstId), /profile|switch|stale/i);
  assert.equal(await readFile(file, 'utf8'), before);
  assert.deepEqual((await store.switchProfile(firstId)).state, working);
  assert.deepEqual((await store.switchProfile(secondId)).state.daily, {});
  assert.equal((await createStore(directory).load()).account.activeProfileId, secondId);
  const switching = store.switchProfile(firstId);
  const stale = store.save(second.state, secondId);
  await switching;
  await assert.rejects(stale, /profile|switch|stale/i);
  assert.equal((await store.load()).account.activeProfileId, firstId);
});

test('a legacy backup recovers every learner field and archives its original before rotation', async t => {
  const { directory, file } = await fixture(t);
  const original = JSON.stringify(practicing('Backup learner'), null, 4);
  const backup = path.join(directory, 'progress.backup.json');
  await writeFile(file, 'bad primary');
  await writeFile(backup, original);
  const store = createStore(directory);
  const loaded = await store.load();
  assert.deepEqual(loaded.state, JSON.parse(original));
  assert.match(loaded.warning, /backup/i);
  await store.save(learner('Later save'), loaded.account.activeProfileId);
  const snapshots = (await readdir(directory)).filter(name => name.startsWith('progress.backup.before-migration-'));
  assert.equal(snapshots.length, 1);
  assert.equal(await readFile(path.join(directory, snapshots[0]), 'utf8'), original);
  assert.equal(JSON.parse(await readFile(backup, 'utf8')).version, 2);
});

test('five profiles persist and a sixth creation leaves disk unchanged', async t => {
  const { directory, store, file } = await fixture(t);
  for (let index = 1; index <= 5; index++) await store.createProfile(details(`Learner ${index}`));
  const before = await readFile(file, 'utf8');
  await assert.rejects(store.createProfile(details('Sixth')), /five|5|limit|full/i);
  assert.equal(await readFile(file, 'utf8'), before);
  assert.equal((await createStore(directory).load()).account.profiles.length, 5);
});

test('account export and import retain every learner and stable active identity', async t => {
  const { directory, store } = await fixture(t);
  const first = await store.createProfile(details('First'));
  await store.createProfile(details('Second'));
  await store.switchProfile(first.account.activeProfileId);
  const external = path.join(directory, 'all-profiles.json');
  await store.exportTo(external);
  const exported = JSON.parse(await readFile(external, 'utf8'));
  assert.equal(exported.version, 2);
  assert.equal(exported.profiles.length, 2);
  await store.createProfile(details('Temporary'));
  await store.importFrom(external);
  const restored = await store.load();
  assert.deepEqual(restored.account.profiles.map(profile => profile.name), ['First', 'Second']);
  assert.equal(restored.account.activeProfileId, first.account.activeProfileId);
  const snapshots = (await readdir(directory)).filter(name => name.startsWith('progress.before-import-'));
  assert.equal(JSON.parse(await readFile(path.join(directory, snapshots[0]), 'utf8')).profiles.length, 3);
});

test('legacy imports add distinct learners and capacity refusal is atomic', async t => {
  const { directory, store, file } = await fixture(t);
  const original = await store.createProfile(details('Same name'));
  const external = path.join(directory, 'legacy.json');
  await writeFile(external, JSON.stringify(learner('Same name')));
  await store.importFrom(external);
  const imported = await store.load();
  assert.equal(imported.account.profiles.length, 2);
  assert.notEqual(imported.account.activeProfileId, original.account.activeProfileId);
  for (let index = 0; index < 3; index++) await store.createProfile(details(`Extra ${index}`));
  const before = await readFile(file, 'utf8');
  const snapshotsBefore = (await readdir(directory)).filter(name => name.startsWith('progress.before-import-'));
  await assert.rejects(store.importFrom(external), /five|5|limit|full/i);
  assert.equal(await readFile(file, 'utf8'), before);
  assert.deepEqual((await readdir(directory)).filter(name => name.startsWith('progress.before-import-')), snapshotsBefore);
});

test('corruption recovery restores the complete account backup', async t => {
  const { directory, store, file } = await fixture(t);
  const first = await store.createProfile(details('First'));
  const second = await store.createProfile(details('Second'));
  await store.switchProfile(first.account.activeProfileId);
  await writeFile(file, 'broken');
  const recovered = await createStore(directory).load();
  assert.equal(recovered.account.profiles.length, 2);
  assert.equal(recovered.account.activeProfileId, second.account.activeProfileId);
  assert.match(recovered.warning, /backup/i);
});

test('unowned legacy progress is retained and blocks silent migration', async t => {
  const { directory, file } = await fixture(t);
  const state = newState();
  state.daily['2026-10-26'] = 3;
  const original = JSON.stringify(state);
  await writeFile(file, original);
  const store = createStore(directory);
  assert.equal((await store.load()).recoveryRequired, true);
  await assert.rejects(store.createProfile(details('Overwrite')), /recover|import|paused/i);
  assert.equal(await readFile(file, 'utf8'), original);
});

test('empty legacy imports cannot erase an existing account', async t => {
  const { directory, store, file } = await fixture(t);
  await store.createProfile(details('Keep me'));
  const external = path.join(directory, 'empty-legacy.json');
  await writeFile(external, JSON.stringify(newState()));
  const before = await readFile(file, 'utf8');
  await assert.rejects(store.importFrom(external), /profile|empty/i);
  assert.equal(await readFile(file, 'utf8'), before);
});

test('each learner keeps their own accent color across saves, switches, and restart', async t => {
  const { directory, store } = await fixture(t);
  const first = await store.createProfile({ ...details('First'), color: '#AABBCC' });
  const firstId = first.account.activeProfileId;
  const second = await store.createProfile(details('Second'));
  const secondId = second.account.activeProfileId;
  assert.equal(second.account.activeColor, '#38AFCD');
  await store.save(second.state, secondId, '#F06292');
  const selected = await store.switchProfile(firstId);
  assert.equal(selected.account.activeColor, '#AABBCC');
  await store.save(selected.state, firstId);
  const restarted = createStore(directory);
  assert.equal((await restarted.load()).account.activeColor, '#AABBCC');
  assert.equal((await restarted.switchProfile(secondId)).account.activeColor, '#F06292');
});
