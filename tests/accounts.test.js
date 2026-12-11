import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, startSession, submitAnswer, advanceSession } from '../src/engine.js';
import { newAccount, validateAccount, migrateAccount, accountState, accountInfo, addProfile, selectProfile, saveProfile } from '../src/accounts.js';

const details = (name = 'Kai') => ({ name, ageBand: 'child' });
const lesson = [{ id: 'math-one', subject: 'math', topicId: 'counting', answer: '2', explanation: 'One plus one is two.' }];
const namedState = () => ({ ...newState(), profile: details() });

test('Standard permits five independent profiles and refuses a sixth', () => {
  let account = newAccount();
  for (let index = 1; index <= 5; index++) account = addProfile(account, details(`Learner ${index}`), `profile-${index}`);
  assert.equal(account.profiles.length, 5);
  assert.equal(account.activeProfileId, 'profile-5');
  assert.throws(() => addProfile(account, details('Sixth'), 'profile-6'), /limit|five|5/i);
  assert.equal(account.profiles.length, 5);
});

test('switching and saving preserve both learners including their unfinished lessons', () => {
  const empty = newAccount();
  const first = addProfile(empty, details('  Kai  '), 'kai');
  const started = startSession(accountState(first), lesson, { subject: 'math', date: '2026-10-26' });
  const answered = submitAnswer(started, lesson, '2', { date: '2026-10-26' });
  const saved = saveProfile(first, answered, 'kai');
  const second = addProfile(saved, { name: 'Rae', ageBand: 'adult' }, 'rae');
  const switched = selectProfile(second, 'kai');
  assert.deepEqual(accountState(switched), answered);
  assert.equal(accountState(second).active, null);
  assert.equal(accountState(first).profile.name, 'Kai');
  assert.equal(accountState(first).active, null);
  assert.deepEqual(empty, { version: 2, tier: 'standard', activeProfileId: null, profiles: [] });
  assert.deepEqual(accountInfo(switched), {
    tier: 'standard', tierName: 'Standard', profileLimit: 5, activeProfileId: 'kai', activeColor: '#38AFCD', profiles: [
      { id: 'kai', name: 'Kai', ageBand: 'child', color: '#38AFCD', completedSessions: 0, answered: 1 },
      { id: 'rae', name: 'Rae', ageBand: 'adult', color: '#38AFCD', completedSessions: 0, answered: 0 },
    ],
  });
  assert.equal(accountInfo(saveProfile(switched, advanceSession(answered, { date: '2026-10-26' }), 'kai')).profiles[0].completedSessions, 1);
});

test('profile IDs are unique identities even when names match', () => {
  const first = addProfile(newAccount(), details());
  const second = addProfile(first, details());
  assert.notEqual(second.profiles[0].id, second.profiles[1].id);
  assert.throws(() => addProfile(first, details('Other'), first.activeProfileId), /id|exist|duplicate/i);
  assert.throws(() => selectProfile(first, 'missing'), /profile/i);
});

test('stale saves cannot overwrite another learner and empty onboarding requires the null identity', () => {
  const first = addProfile(newAccount(), details(), 'kai');
  const second = addProfile(first, details('Rae'), 'rae');
  assert.throws(() => saveProfile(second, accountState(first), 'kai'), /stale|changed|active|match/i);
  assert.equal(accountState(second).profile.name, 'Rae');
  assert.throws(() => saveProfile(newAccount(), namedState(), 'stale'), /stale|changed|active|match/i);
  const onboarded = saveProfile(newAccount(), namedState(), null);
  assert.equal(onboarded.profiles.length, 1);
  assert.equal(accountState(onboarded).profile.name, 'Kai');
  assert.deepEqual(saveProfile(newAccount(), newState(), null), newAccount());
});

test('new profile names and age bands are validated before a profile is added', () => {
  for (const profile of [details(''), details('  '), details('a'.repeat(41)), details('x\u0000'), { name: 'Kai', ageBand: 'senior' }, { ...details(), tier: 'group' }]) {
    assert.throws(() => addProfile(newAccount(), profile), /profile|name|age/i);
  }
  assert.equal(accountState(addProfile(newAccount(), details(`  ${'A'.repeat(40)}  `))).profile.name, 'A'.repeat(40));
});

test('account validation rejects injected policy, unsafe keys and malformed nested states', () => {
  const valid = addProfile(newAccount(), details(), 'kai');
  assert.equal(validateAccount(valid), true);
  for (const bad of [
    { ...valid, tier: 'group' }, { ...valid, profileLimit: 99 },
    { ...valid, activeProfileId: null }, { ...newAccount(), activeProfileId: 'kai' },
    { ...valid, profiles: [...valid.profiles, valid.profiles[0]] },
    { ...valid, profiles: [{ id: '__proto__', color: '#38AFCD', state: namedState() }] },
    { ...valid, profiles: [{ id: 'kai', color: '#38AFCD', state: newState() }] },
    { ...valid, profiles: [{ id: 'kai', color: '#38AFCD', state: { ...namedState(), daily: { 'bad-date': 1 } } }] },
    JSON.parse(JSON.stringify(valid).replace('"tier":"standard"', '"tier":"standard","__proto__":{}')),
    { ...valid, profiles: Array.from({ length: 6 }, (_, index) => ({ id: `learner-${index}`, color: '#38AFCD', state: namedState() })), activeProfileId: 'learner-0' },
  ]) {
    assert.equal(validateAccount(bad), false);
    assert.throws(() => migrateAccount(bad));
  }
  const badState = namedState(); badState.items.constructor = {};
  assert.throws(() => saveProfile(valid, badState, 'kai'));
});

test('each profile retains its accent color across saves and switches', () => {
  const first = addProfile(newAccount(), details(), 'kai');
  assert.equal(accountInfo(first).activeColor, '#38AFCD');
  const colored = saveProfile(first, accountState(first), 'kai', '#fF8800');
  const second = addProfile(colored, { ...details('Rae'), color: '#123ABC' }, 'rae');
  assert.equal(accountInfo(second).activeColor, '#123ABC');
  const back = selectProfile(second, 'kai');
  assert.equal(accountInfo(saveProfile(back, accountState(back), 'kai')).activeColor, '#FF8800');
  assert.equal(accountInfo(first).activeColor, '#38AFCD');
  for (const color of ['red', '#123', '#12345G', '', null, 'url(x)']) {
    assert.throws(() => addProfile(newAccount(), { ...details(), color }), /color|accent/i);
    assert.throws(() => saveProfile(back, accountState(back), 'kai', color), /color|accent/i);
    assert.equal(validateAccount({ ...first, profiles: [{ ...first.profiles[0], color }] }), false);
  }
  assert.equal(accountInfo(migrateAccount(namedState())).activeColor, '#38AFCD');
});

test('legacy names remain intact and optional blank legacy nicknames preserve active progress', () => {
  const legacy = { ...namedState(), profile: details('L'.repeat(60)) };
  assert.equal(accountState(migrateAccount(legacy)).profile.name, 'L'.repeat(60));
  for (const name of ['', '  ']) {
    const blank = submitAnswer(startSession({ ...namedState(), profile: details(name) }, lesson,
      { subject: 'math', date: '2026-10-26' }), lesson, '2', { date: '2026-10-26' });
    const migrated = migrateAccount(blank);
    assert.deepEqual(accountState(migrated), { ...blank, profile: details('Learner') });
    assert.equal(accountInfo(migrated).profiles[0].name, 'Learner');
    assert.equal(validateAccount(migrated), true);
  }
});

test('legacy migration preserves all progress and active lessons and version two retains identities', () => {
  const original = submitAnswer(startSession(namedState(), lesson, { subject: 'math', date: '2026-10-26' }), lesson, '2', { date: '2026-10-26' });
  const migrated = migrateAccount(original);
  assert.equal(validateAccount(migrated), true);
  assert.deepEqual(accountState(migrated), original);
  const restored = migrateAccount(JSON.parse(JSON.stringify(migrated)));
  assert.deepEqual(restored, migrated);
  restored.profiles[0].state.daily['2026-10-26'] = 99;
  assert.equal(accountState(migrated).daily['2026-10-26'], 1);
  assert.deepEqual(migrateAccount(newState()), newAccount());
  const orphaned = { ...newState(), daily: { '2026-10-26': 3 } };
  assert.throws(() => migrateAccount(orphaned), /profile|progress|data/i);
});
