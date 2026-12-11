import test from 'node:test';
import assert from 'node:assert/strict';
import { annotateLessonText } from '../src/lesson-notes.js';

test('every authored occurrence gets a star without marking partial words',()=>{
  const html=annotateLessonText('Moses met them. Moses spoke; Moses-like is a comparison. Manna, not mammal.',{markers:['Moses','Manna']});
  assert.equal((html.match(/data-action="christ-note"/g)||[]).length,4);
  assert.ok(html.includes('not mammal.'));
});
test('lesson annotations preserve literal text without executing HTML',()=>{
  const html=annotateLessonText('<script>alert(1)</script> & Moses',{markers:['Moses']});
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.equal((html.match(/data-action="christ-note"/g)||[]).length,1);
});
test('text without a curated connection is never automatically interpreted',()=>{
  assert.equal(annotateLessonText('Moses and Joseph',null),'Moses and Joseph');
  assert.equal(annotateLessonText('print("★")',null),'print(&quot;★&quot;)');
});
