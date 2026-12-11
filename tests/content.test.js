import test from 'node:test';
import assert from 'node:assert/strict';
import { subjects, topics, items } from '../src/content.js';

const normal = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[.,!?]/g, '').trim().replace(/\s+/g, ' ');

test('starter curriculum has all subjects and promised coverage', () => {
  assert.deepEqual(subjects.map(s => s.id), ['math', 'science', 'english', 'tagalog', 'bible', 'python']);
  assert.equal(items.length, 168);
  assert.equal(new Set(items.map(i => i.id)).size, 168);
  for (const s of subjects) {
    assert.equal(items.filter(i => i.subject === s.id).length, s.id === 'tagalog' ? 48 : 24);
    assert.equal(topics.filter(t => t.subject === s.id).length, s.id === 'tagalog' ? 6 : s.id === 'math' ? 4 : 3);
  }
  for (const topic of topics) assert.equal(items.filter(i => i.topicId === topic.id).length, ['math-multiplication','math-division'].includes(topic.id)?4:8);
});

test('split multiplication and division retain the original exercise identities and cover only their own operation',()=>{
  for(const [topic,operation,first] of [['math-multiplication','×',17],['math-division','÷',21]]){
    const group=items.filter(item=>item.topicId===topic);
    assert.deepEqual(group.map(item=>item.id),Array.from({length:4},(_,i)=>`math-${first+i}`));
    assert.ok(group.every(item=>item.math.operation===operation));
  }
});

test('every item can be presented and graded without ambiguous choice alternatives', () => {
  for (const item of items) {
    const topic = topics.find(t => t.id === item.topicId);
    assert.equal(topic?.subject, item.subject, item.id);
    for (const key of ['id', 'prompt', 'answer', 'hint', 'explanation', 'example', 'sourceNote']) {
      assert.equal(typeof item[key], 'string', `${item.id}: ${key}`);
      assert.ok(item[key].trim().length > 0, `${item.id}: empty ${key}`);
    }
    assert.equal(item.choices.length, 4, item.id);
    assert.equal(new Set(item.choices.map(normal)).size, 4, item.id);
    assert.equal(item.choices.filter(c => normal(c) === normal(item.answer)).length, 1, item.id);
    assert.ok(item.accepted.map(normal).includes(normal(item.answer)), item.id);
    assert.equal(item.choices.filter(c => item.accepted.map(normal).includes(normal(c))).length, 1, item.id);
    assert.deepEqual(Object.keys(item.byAge), ['child', 'teen', 'adult']);
    for (const band of ['child', 'teen', 'adult']) {
      assert.ok(item.byAge[band].prompt?.length > 5, `${item.id}: ${band} prompt`);
      assert.ok(item.byAge[band].explanation?.length > 10, `${item.id}: ${band} explanation`);
    }
    assert.notEqual(item.byAge.child.prompt, item.byAge.adult.prompt, `${item.id}: meaningful age context`);
  }
});

test('arithmetic answer keys agree with the operands', () => {
  for (const item of items.filter(i => i.subject === 'math')) {
    const { a, b, operation } = item.math;
    const expected = operation === '+' ? a + b : operation === '-' ? a - b : operation === '×' ? a * b : a / b;
    assert.equal(Number(item.answer), expected, item.id);
    assert.ok(item.accepted.every(a => normal(a) === normal(item.answer) || !/^\d+$/.test(a)), item.id);
  }
});

test('Tagalog includes recognition of meanings and recall of Tagalog vocabulary', () => {
  const tagalog = items.filter(i => i.subject === 'tagalog');
  assert.ok(tagalog.some(i => i.direction === 'toEnglish'));
  assert.ok(tagalog.some(i => i.direction === 'toTagalog'));
  const cooked = tagalog.find(i => i.id === 'tl-food-02');
  assert.equal(cooked.answer, 'kanin');
  assert.ok(!cooked.accepted.includes('bigas'));
  assert.ok(!cooked.accepted.includes('palay'));
});

test('the visible context does not print the exact language target answer', () => {
  for (const item of items.filter(i => i.subject === 'english' || i.subject === 'tagalog')) {
    const example = ` ${normal(item.example)} `;
    assert.ok(!example.includes(` ${normal(item.answer)} `), `${item.id}: example reveals target`);
    for (const band of bandsForTest) assert.equal(item.byAge[band].example, item.example);
  }
});

const bandsForTest = ['child', 'teen', 'adult'];

test('Python has static snippets and short deterministic answers', () => {
  for (const item of items.filter(i => i.subject === 'python')) {
    assert.ok(item.code.length > 5);
    assert.ok(item.sourceNote.includes('docs.python.org'));
    assert.ok(!item.code.includes('eval('));
    assert.ok(!item.code.includes('input('));
  }
});

