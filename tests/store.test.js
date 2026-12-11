import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm, unlink } from 'node:fs/promises';
import path from 'node:path';
import { createStore } from '../desktop/store.js';
import { newState } from '../src/engine.js';

async function fixture(t) {
  // The Windows execution sandbox restricts rename in its redirected OS temp.
  const temporaryRoot = path.resolve('artifacts', 'store-tests');
  await mkdir(temporaryRoot, { recursive: true });
  const directory = await mkdtemp(path.join(temporaryRoot, 'case-'));
  t.after(() => {
    if (!directory.startsWith(temporaryRoot + path.sep)) throw new Error('Unsafe test cleanup path.');
    return rm(directory, { recursive: true, force: true });
  });
  return { directory, store: createStore(directory), file: path.join(directory, 'progress.json'), backup: path.join(directory, 'progress.backup.json') };
}

function learner(name) {
  return { ...newState(), profile: { name, ageBand: 'adult' } };
}

function savedName(text) {
  const account = JSON.parse(text);
  return account.profiles.find(profile => profile.id === account.activeProfileId).state.profile.name;
}

test('fresh storage has no progress and saves a state readable after restart', async t => {
  const { directory, store } = await fixture(t);
  const empty = await store.load();
  assert.equal(empty.state, null);
  assert.equal(empty.warning, null);
  assert.equal(empty.recoveryRequired, false);
  assert.deepEqual(empty.account.profiles, []);
  assert.equal(empty.account.profileLimit, 5);
  await store.save(learner('Ari'));
  const restarted = await createStore(directory).load();
  assert.equal(restarted.state.profile.name, 'Ari');
  assert.equal(restarted.warning, null);
});

test('second save keeps the last valid state as backup', async t => {
  const { store, backup } = await fixture(t);
  await store.save(learner('First'));
  await store.save(learner('Second'));
  assert.equal(savedName(await readFile(backup, 'utf8')), 'First');
});

test('concurrent saves remain ordered and capture the submitted snapshot', async t => {
  const { store, directory } = await fixture(t);
  const state = learner('First');
  const first = store.save(state);
  state.profile.name = 'Changed after submission';
  const second = store.save(learner('Second'));
  await Promise.all([first, second]);
  assert.equal((await createStore(directory).load()).state.profile.name, 'Second');
  assert.equal(savedName(await readFile(path.join(directory, 'progress.backup.json'), 'utf8')), 'First');
  assert.equal((await readdir(directory)).some(name => name.endsWith('.tmp')), false);
});

test('invalid state is rejected without changing saved progress or poisoning later saves', async t => {
  const { store, file } = await fixture(t);
  await store.save(learner('Safe'));
  const before = await readFile(file, 'utf8');
  await assert.rejects(store.save({ version: 1, profile: { name: '<script>', ageBand: 'unknown' } }), /invalid|valid/i);
  assert.equal(await readFile(file, 'utf8'), before);
  await store.save(learner('Still usable'));
  assert.equal((await store.load()).state.profile.name, 'Still usable');
});

test('a corrupt primary is preserved and recovered from a valid backup with a warning', async t => {
  const { directory, store, file } = await fixture(t);
  await store.save(learner('Backup learner'));
  await store.save(learner('Latest learner'));
  await writeFile(file, '{broken');
  const result = await createStore(directory).load();
  assert.equal(result.state.profile.name, 'Backup learner');
  assert.match(result.warning, /backup/i);
  assert.equal(result.recoveryRequired, false);
  const preserved = (await readdir(directory)).filter(name => name.startsWith('progress.corrupt-'));
  assert.equal(preserved.length, 1);
  assert.equal(await readFile(path.join(directory, preserved[0]), 'utf8'), '{broken');
  assert.equal(savedName(await readFile(file, 'utf8')), 'Backup learner');
});

test('unrecoverable corruption blocks ordinary saves until explicit recovery', async t => {
  const { directory, store, file, backup } = await fixture(t);
  await store.save(learner('Original'));
  await writeFile(file, 'broken primary');
  await writeFile(backup, 'broken backup');
  const restarted = createStore(directory);
  const result = await restarted.load();
  assert.equal(result.state, null);
  assert.equal(result.recoveryRequired, true);
  assert.match(result.warning, /recover|import/i);
  await assert.rejects(restarted.save(learner('Silent overwrite')), /recover|import/i);
  assert.equal(await readFile(file, 'utf8'), 'broken primary');
  await restarted.recover(learner('Fresh start'));
  assert.equal((await restarted.load()).state.profile.name, 'Fresh start');
  const corruptCopies = await Promise.all((await readdir(directory)).filter(name => name.includes('.corrupt-')).map(name => readFile(path.join(directory, name), 'utf8')));
  assert.ok(corruptCopies.includes('broken primary'));
  assert.ok(corruptCopies.includes('broken backup'));
});

test('missing primary can recover from the backup', async t => {
  const { directory, store, file } = await fixture(t);
  await store.save(learner('Recovered'));
  await store.save(learner('Latest'));
  await unlink(file);
  const result = await createStore(directory).load();
  assert.equal(result.state.profile.name, 'Recovered');
  assert.match(result.warning, /backup/i);
});

test('export and import round trip; an invalid import does not replace progress', async t => {
  const { directory, store, file } = await fixture(t);
  const external = path.join(directory, 'my-backup.json');
  await store.save(learner('Exported'));
  await store.exportTo(external);
  await store.save(learner('Current'));
  const imported = await store.importFrom(external);
  assert.equal(imported.profile.name, 'Exported');
  const before = await readFile(file, 'utf8');
  await writeFile(external, JSON.stringify({ version: 999 }));
  await assert.rejects(store.importFrom(external), /invalid|valid|unsupported/i);
  assert.equal(await readFile(file, 'utf8'), before);
});

test('a valid import explicitly repairs a corrupt installation while retaining the original', async t => {
  const { directory, file } = await fixture(t);
  await writeFile(file, 'unreadable original');
  const external = path.join(directory, 'import.json');
  await writeFile(external, JSON.stringify(learner('Restored')));
  const store = createStore(directory);
  assert.equal((await store.load()).recoveryRequired, true);
  await store.importFrom(external);
  assert.equal((await store.load()).state.profile.name, 'Restored');
  assert.equal((await store.load()).recoveryRequired, false);
});

test('import retains a permanent pre-import snapshot after subsequent autosaves rotate the rolling backup', async t => {
  const { directory, store } = await fixture(t);
  await store.save(learner('Before import'));
  const external = path.join(directory, 'import.json');
  await writeFile(external, JSON.stringify(learner('Imported')));
  await store.importFrom(external);
  await store.save(learner('Later autosave'));
  const snapshots = (await readdir(directory)).filter(name => name.startsWith('progress.before-import-'));
  assert.equal(snapshots.length, 1);
  assert.equal(savedName(await readFile(path.join(directory, snapshots[0]), 'utf8')), 'Before import');
});

test('oversized imported files are rejected before replacing saved progress', async t => {
  const { directory, store, file } = await fixture(t);
  await store.save(learner('Safe'));
  const before = await readFile(file, 'utf8');
  const external = path.join(directory, 'large.json');
  await writeFile(external, ' '.repeat(10 * 1024 * 1024 + 1));
  await assert.rejects(store.importFrom(external), /large|size/i);
  assert.equal(await readFile(file, 'utf8'), before);
});

test('flush waits for queued writes so a normal app shutdown can finish saving', async t => {
  const { directory, store } = await fixture(t);
  const saving = store.save(learner('Saved before closing'));
  await store.flush();
  assert.equal((await createStore(directory).load()).state.profile.name, 'Saved before closing');
  await saving;
});
