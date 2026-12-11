import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, startSession, submitAnswer, advanceSession, useHint, itemView, stats, localDate, normalizeAnswer } from '../src/engine.js';
import { validateState } from '../src/schema.js';

const day = '2026-10-26';
const card = {
  id: 'math-one', subject: 'math', topicId: 'addition', prompt: 'What is 2 + 2?',
  answer: '4', accepted: ['four'], choices: ['3', '4', '5', '6'], hint: 'Count on two.',
  explanation: 'Two and two make four.', example: '2 + 2 = 4', sourceNote: 'Original arithmetic.',
  byAge: { child: { prompt: 'Two shells and two shells?' }, teen: {}, adult: { prompt: 'Two dollars plus two dollars?' } },
};
const cards = [card];
const begin = (state = newState(), date = day, content = cards) => startSession(state, content, { subject: 'math', topicId: 'addition', date });
const answer = (state, text = '4', date = day, content = cards) => submitAnswer(state, content, text, { date });
const completeCorrect = (state, date = day) => advanceSession(answer(begin(state, date), '4', date), { date });

test('a correct answer records local practice without changing the input state', () => {
  const initial = begin();
  const before = JSON.stringify(initial);
  const next = answer(initial);
  assert.equal(JSON.stringify(initial), before);
  assert.equal(next.active.feedback.correct, true);
  assert.equal(next.daily[day], 1);
  assert.equal(next.items[card.id].due, '2026-10-27');
  assert.equal(next.items[card.id].reviews, 1);
  assert.equal(validateState(next), true);
});

test('repeated submit, including after JSON restart, cannot double-award answers', () => {
  const once = answer(begin());
  const resumed = JSON.parse(JSON.stringify(once));
  assert.deepEqual(answer(resumed), once);
  assert.equal(resumed.active.answered, 1);
  assert.deepEqual(advanceSession(begin()), begin());
});

test('promotion requires three unassisted correct answers in completed sessions', () => {
  const first = completeCorrect(newState());
  const second = completeCorrect(first, '2026-10-27');
  assert.equal(second.items[card.id].mode, 'choice');
  const thirdPending = answer(begin(second, '2026-10-28'), '4', '2026-10-28');
  assert.equal(thirdPending.items[card.id].mode, 'choice');
  const third = advanceSession(thirdPending, { date: '2026-10-28' });
  assert.equal(third.items[card.id].mode, 'typed');
  assert.equal(third.lastSummary.promoted, 1);
  assert.equal(begin(third).active.queue[0].mode, 'typed');
  assert.equal(validateState(third), true);
});

test('hints prevent promotion and do not count as unassisted success', () => {
  const first = completeCorrect(newState());
  const second = completeCorrect(first);
  const assisted = answer(useHint(begin(second)));
  assert.equal(assisted.active.feedback.assisted, true);
  const finished = advanceSession(assisted, { date: day });
  assert.equal(finished.items[card.id].mode, 'choice');
  assert.equal(finished.items[card.id].successStreak, 2);
});

test('two consecutive typed errors return the item to choice without endless retries', () => {
  let state = completeCorrect(completeCorrect(completeCorrect(newState())));
  state = answer(begin(state), '9');
  assert.equal(state.active.queue.length, 2);
  state = advanceSession(state, { date: day });
  assert.equal(state.active.queue[state.active.index].mode, 'typed');
  state = answer(state, '9');
  assert.equal(state.items[card.id].mode, 'choice');
  assert.equal(state.items[card.id].successStreak, 0);
  assert.equal(state.active.queue.length, 2);
  state = advanceSession(state, { date: day });
  assert.equal(state.active, null);
  assert.equal(state.lastSummary.answered, 2);
  assert.equal(begin(state).active.queue[0].mode, 'choice');
});

test('one missed item gets a later retry and successful retry schedules only once', () => {
  const content = [card, { ...card, id: 'math-two', answer: '7', accepted: [], choices: ['1', '3', '7', '8'] }];
  let state = answer(begin(newState(), day, content), '99', day, content);
  assert.deepEqual(state.active.queue.map(entry => entry.itemId), ['math-one', 'math-two', 'math-one']);
  state = advanceSession(state, { date: day });
  state = answer(state, '7', day, content);
  state = advanceSession(state, { date: day });
  state = answer(state, '4', day, content);
  assert.equal(state.items[card.id].scheduleStep, 1);
  assert.equal(state.items[card.id].due, '2026-10-27');
  assert.equal(state.active.answered, 3);
  assert.equal(state.active.correct, 2);
});

test('sessions have at most ten original questions and one retry per missed item', () => {
  const content = Array.from({ length: 15 }, (_, index) => ({ ...card, id: `math-${index}` }));
  let state = begin(newState(), day, content);
  assert.equal(state.active.queue.length, 10);
  while (state.active) state = advanceSession(answer(state, 'no', day, content), { date: day });
  assert.equal(state.lastSummary.answered, 20);
  assert.equal(state.lastSummary.correct, 0);
  assert.equal(validateState(state), true);
});

test('accepted variants and harmless punctuation work while accents remain meaningful', () => {
  assert.equal(normalizeAnswer('  FOUR!  '), 'four');
  assert.equal(normalizeAnswer('Don’t   stop.'), "don't stop");
  assert.notEqual(normalizeAnswer('niño'), normalizeAnswer('nino'));
  assert.equal(answer(begin(), ' Four! ').active.feedback.correct, true);
  assert.equal(answer(begin(), '').active.feedback.correct, false);
});

test('local date formatting uses local fields and calendar scheduling crosses year boundaries', () => {
  assert.equal(localDate(new Date(2026, 9, 26, 23, 59)), day);
  const state = answer(begin(newState(), '2026-12-31'), '4', '2026-12-31');
  assert.equal(state.items[card.id].due, '2027-01-01');
});

test('completed sessions provide summaries and count a calendar-day activity streak', () => {
  let state = completeCorrect(newState(), '2026-10-24');
  state = completeCorrect(state, '2026-10-25');
  state = completeCorrect(state, day);
  assert.equal(state.active, null);
  assert.deepEqual(state.lastSummary, { subject: 'math', answered: 1, correct: 1, promoted: 1 });
  const report = stats(state, cards, day);
  assert.equal(report.practiced, 1);
  assert.equal(report.mastered, 1);
  assert.equal(report.completedSessions, 3);
  assert.equal(report.today, 1);
  assert.equal(report.streak, 3);
  assert.equal(report.bySubject.math.practiced, 1);
  assert.equal(stats(state, cards, '2026-10-28').streak, 0);
});

test('due review sorting works while future cards remain available for free practice', () => {
  let state = completeCorrect(newState());
  assert.equal(stats(state, cards, day).due, 0);
  assert.equal(stats(state, cards, '2026-10-27').due, 1);
  assert.equal(begin(state).active.queue.length, 1);
});

test('age adaptations overlay lesson text without changing answers or difficulty', () => {
  assert.equal(itemView(card, 'adult').prompt, 'Two dollars plus two dollars?');
  assert.equal(itemView(card, 'child').hint, card.hint);
  assert.equal(itemView(card, 'adult').answer, '4');
  assert.equal(itemView(card, 'unknown').prompt, card.prompt);
});

test('schema rejects unknown keys, unsafe objects, bad dates, and invalid counters', () => {
  assert.equal(validateState(newState()), true);
  const badInputs = [null, [], {}, { ...newState(), version: 2 }, { ...newState(), injected: true },
    { ...newState(), profile: { name: 'A', ageBand: 'baby' } },
    { ...newState(), daily: { '2026-02-30': 1 } },
    { ...newState(), daily: { [day]: -1 } },
    { ...newState(), daily: { [day]: Infinity } },
    JSON.parse('{"version":1,"profile":null,"items":{"__proto__":{}},"active":null,"daily":{},"sessions":[],"lastSummary":null}'),
  ];
  for (const input of badInputs) assert.equal(validateState(input), false);
  const cyclic = newState(); cyclic.active = cyclic;
  assert.equal(validateState(cyclic), false);
});

test('schema validates active feedback and rejects inconsistent duplicate queue/history records', () => {
  const state = answer(begin());
  assert.equal(validateState(state), true);
  const badIndex = structuredClone(state); badIndex.active.index = 22;
  const badAnswers = structuredClone(state); badAnswers.active.correct = 100;
  const badQueue = structuredClone(state); badQueue.active.queue.push({ ...badQueue.active.queue[0] });
  const badFeedback = structuredClone(state); badFeedback.active.feedback.correct = 'true';
  for (const input of [badIndex, badAnswers, badQueue, badFeedback]) assert.equal(validateState(input), false);
});

test('schema rejects sparse internal arrays that would become null after serialization', () => {
  const state = begin();
  state.active.successful = new Array(1);
  assert.equal(validateState(state), false);
});

test('abandoned answers do not advance the completed-session promotion streak', () => {
  let state = answer(begin());
  assert.equal(state.items[card.id].successStreak, 0);
  state.active = null;
  state = completeCorrect(completeCorrect(state));
  assert.equal(state.items[card.id].mode, 'choice');
  assert.equal(state.items[card.id].successStreak, 2);
  assert.equal(state.lastSummary.promoted, 0);
  assert.equal(state.items[card.id].reviews, 3);
  state = completeCorrect(state);
  assert.equal(state.items[card.id].mode, 'typed');
  assert.equal(state.lastSummary.promoted, 1);
  assert.equal(state.sessions.length, 3);
  assert.equal(validateState(state), true);
});

test('Bible study and Python support complete practice, subject metrics, and valid imports', () => {
  let state = newState();
  const content = ['bible', 'python'].map(subject => ({ ...card, id: `${subject}-one`, subject, topicId: `${subject}-intro` }));
  for (const item of content) {
    state = startSession(state, content, { subject: item.subject, topicId: item.topicId, date: day });
    assert.equal(validateState(state), true);
    state = submitAnswer(state, content, '4', { date: day });
    state = advanceSession(state, { date: day });
    assert.equal(validateState(state), true);
    assert.equal(stats(state, content, day).bySubject[item.subject].practiced, 1);
  }
  assert.equal(stats(state, content, day).completedSessions, 2);
});

test('Python grading preserves meaningful case and punctuation', () => {
  const item = { ...card, id: 'python-true', subject: 'python', topicId: 'python-intro', answer: 'True', accepted: [] };
  const start = () => startSession(newState(), [item], { subject: 'python', date: day });
  assert.equal(submitAnswer(start(), [item], 'true', { date: day }).active.feedback.correct, false);
  assert.equal(submitAnswer(start(), [item], '"True"', { date: day }).active.feedback.correct, false);
  assert.equal(submitAnswer(start(), [item], ' True ', { date: day }).active.feedback.correct, true);
});
