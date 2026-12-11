import test from 'node:test';
import assert from 'node:assert/strict';
import { bibleSubject, bibleTopics, bibleItems } from '../src/bible-content.js';
import { normalizeAnswer } from '../src/engine.js';

const versions = new Set(['KJV', 'NRSVue', 'RSV–2CE', 'Jerusalem Bible']);
const allowedHosts = new Set(['www.biblegateway.com', 'loc.ignatius.com', 'ignatius.com', 'summit.melbournecatholic.org', 'www.vatican.va']);

test('Bible curriculum has 24 unique questions in three complete topics', () => {
  assert.equal(bibleSubject.id, 'bible');
  assert.equal(bibleItems.length, 24);
  assert.equal(new Set(bibleItems.map(item => item.id)).size, 24);
  assert.equal(bibleTopics.length, 3);
  for (const topic of bibleTopics) {
    assert.equal(topic.subject, 'bible');
    assert.equal(bibleItems.filter(item => item.topicId === topic.id).length, 8);
  }
});

test('every Bible question has a unique answer, usable age adaptations, and checked provenance', () => {
  const usedVersions = new Set();
  for (const item of bibleItems) {
    assert.equal(item.subject, 'bible');
    assert.ok(bibleTopics.some(topic => topic.id === item.topicId));
    for (const key of ['prompt', 'answer', 'hint', 'explanation', 'example', 'sourceNote']) assert.ok(item[key]?.trim(), `${item.id}: ${key}`);
    assert.equal(item.choices.length, 4, item.id);
    assert.equal(new Set(item.choices.map(normalizeAnswer)).size, 4, item.id);
    assert.equal(item.choices.filter(choice => item.accepted.map(normalizeAnswer).includes(normalizeAnswer(choice))).length, 1, item.id);
    assert.ok(item.accepted.includes(item.answer), item.id);
    assert.ok(item.translationNotes.length >= 1, item.id);
    for (const note of item.translationNotes) {
      assert.ok(versions.has(note.version), `${item.id}: exact requested version`);
      usedVersions.add(note.version);
      assert.ok(note.reference.length > 2, item.id);
      assert.ok(note.note.length > 20, item.id);
      assert.equal(new URL(note.sourceUrl).protocol, 'https:');
      assert.ok(allowedHosts.has(new URL(note.sourceUrl).hostname), item.id);
      assert.ok(!note.sourceUrl.includes('RSVCE'), `${item.id}: do not substitute RSV-CE`);
    }
    for (const band of ['child', 'teen', 'adult']) {
      assert.ok(item.byAge[band].prompt.length > 10);
      assert.ok(item.byAge[band].explanation.length > 20);
      const visibleExample = ` ${normalizeAnswer(item.byAge[band].example)} `;
      assert.ok(!visibleExample.includes(` ${normalizeAnswer(item.answer)} `), `${item.id}: example reveals answer`);
    }
    assert.notEqual(item.byAge.child.prompt, item.byAge.adult.prompt, item.id);
  }
  assert.deepEqual([...usedVersions].sort(), [...versions].sort());
});

test('curated Christ connections distinguish typology and include both Testaments and primary sources', () => {
  const connected = bibleItems.filter(item => item.christConnection);
  assert.ok(connected.length >= 3);
  for (const item of connected) {
    const connection = item.christConnection;
    assert.ok(['prophecy', 'type', 'christophany'].includes(connection.kind));
    assert.ok(connection.oldTestament && connection.newTestament && connection.note);
    assert.ok(connection.markers.length > 0);
    const prose = [item.prompt, item.example, ...item.translationNotes.map(note => note.note), ...Object.values(item.byAge).map(age => age.prompt)].join(' ');
    for (const marker of connection.markers) assert.ok(prose.includes(marker), `${item.id}: marker actually occurs`);
    assert.ok(connection.sourceUrls.some(url => url.startsWith('https://www.vatican.va/')));
    assert.ok(connection.sourceUrls.some(url => url.includes('biblegateway.com')));
  }
  assert.ok(connected.some(item => item.christConnection.markers.includes('Adam')));
  assert.ok(connected.some(item => item.christConnection.markers.includes('Passover lamb')));
  assert.ok(connected.some(item => item.christConnection.markers.includes('rock at Horeb')));
});

test('Bible guide is disclosed as editorial and lessons identify paraphrases', () => {
  assert.match(bibleSubject.guideIntro, /editorial/i);
  for (const item of bibleItems) assert.match(item.sourceNote, /original paraphrase/i);
});

test('each Bible lesson opens its source notes with a specific KJV comparison baseline', () => {
  const comparisons = new Set();
  for (const item of bibleItems) {
    const baseline = item.translationNotes[0];
    assert.equal(baseline.version, 'KJV', item.id);
    assert.match(baseline.note, /KJV baseline:/);
    assert.match(baseline.sourceUrl, /version=KJV/);
    comparisons.add(baseline.note);
  }
  assert.equal(comparisons.size, 24);
});
