import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {items} from '../src/content.js';
import {startSession,submitAnswer} from '../src/engine.js';
const require=createRequire(import.meta.url);
const {_electron}=require(process.env.SCHOLAR_PLAYWRIGHT||'playwright');
const output=path.resolve('artifacts/math-profile-check');
await fs.mkdir(output,{recursive:true});
const data=await fs.mkdtemp(path.join(output,'learner-'));
const executable=path.resolve(process.env.SCHOLAR_EXECUTABLE||'dist/Scholar Otter 0.3.4/Scholar Otter.exe');
let app;let page;
const errors=[];
async function launch(){
  app=await _electron.launch({executablePath:executable,args:['--ui-test'],env:{...process.env,SCHOLAR_OTTER_DATA_DIR:data}});
  page=await app.firstWindow();
  page.on('pageerror',e=>errors.push(e.message));
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
  await app.evaluate(({BrowserWindow})=>{const win=BrowserWindow.getAllWindows()[0];win.webContents.setBackgroundThrottling(false);win.showInactive();});
}
const load=()=>page.evaluate(async()=>{const result=await window.scholar.load();if(!result.ok)throw Error(result.error);return result.state;});
try{
  await launch();
  assert.ok((await page.locator('.welcome-form h2').innerText()).includes('profile'));
  await page.locator('#learner-name').fill('Carmine');
  await page.locator('[name=ageBand][value=adult]').check();
  await page.locator('#welcome-form button[type=submit]').click();
  await page.locator('.subject-grid').waitFor();
  await page.locator('.subject-nav [data-subject=math]').click();
  assert.equal(await page.locator('.topic-card').count(),0);
  await page.locator('.math-option').click();
  assert.equal(await page.locator('.subject-banner h1').innerText(),'Beginner Math');
  assert.deepEqual(await page.locator('.topic-card h3').allTextContents(),['Addition +','Subtraction -','Multiplication *','Division /']);
  await page.getByRole('button',{name:'Division',exact:true}).click();
  await page.getByRole('button',{name:'Next concept slide',exact:true}).click();
  assert.equal(await page.locator('.math-fraction').innerText(),'12\n3');
  await page.locator('[data-topic=math-addition]').click();
  await page.locator('#answer-form').waitFor();
  assert.equal(await page.locator('.lesson-top h1').innerText(),'Addition +');
  assert.deepEqual(await page.locator('.choice-key').allTextContents(),['A','B','C','D']);
  for(const key of ['a','B','c','D']){await page.keyboard.press(key);assert.equal(await page.locator('.choice.selected .choice-key').innerText(),key.toUpperCase());}
  assert.equal(await page.locator('#question-prompt').innerText(),'2 + 3 = x');
  assert.ok((await page.locator('.board-example').innerText()).includes('2 apples'));
  assert.ok(!(await page.locator('.board').innerText()).includes('11 + 12'));
  await page.locator('.math-concept summary').click();
  assert.ok((await page.locator('.math-concept').innerText()).includes('11 + 12 combines 11 and 12 to make 23.'));
  assert.ok(await page.locator('.concept-equation').isVisible());
  await page.waitForTimeout(350);
  const png=await app.evaluate(async({BrowserWindow})=>(await BrowserWindow.getAllWindows()[0].webContents.capturePage()).toPNG().toString('base64'));
  await fs.writeFile(path.join(output,'math-layout.png'),Buffer.from(png,'base64'));
  await page.locator('.choice').filter({has:page.locator('span').filter({hasText:/^5$/})}).click();
  await page.locator('#answer-form button[type=submit]').click();
  await page.locator('.feedback').waitFor();
  const before=await load();assert.equal(before.active.feedback.correct,true);
  await app.close();
  await launch();
  await page.locator('.subject-grid').waitFor();
  assert.equal(await page.locator('.profile-mini strong').innerText(),'Carmine');
  const after=await load();assert.deepEqual(after,before);
  await page.locator('[data-action=resume]').click();
  await page.locator('.feedback').waitFor();
  assert.equal(await page.locator('#question-prompt').innerText(),'2 + 3 = x');
  await page.locator('[data-action=next]').click();
  await page.waitForFunction(()=>document.querySelector('#question-prompt')?.textContent==='4 + 4 = x');
  assert.equal((await load()).items['math-01'].reviews,1);
  async function openMath(topic){
    await page.locator('.subject-nav [data-subject=math]').click();await page.locator('.math-option').click();
    await page.locator(`[data-topic="${topic}"]`).click();
    if(await page.locator('[data-action=confirm]').count())await page.locator('[data-action=confirm]').click();
    await page.locator('#answer-form').waitFor();
  }
  for(const [topic,operation,title] of [['math-multiplication','×','Multiplication *'],['math-division','÷','Division /']]){
    await openMath(topic);const saved=await load();assert.equal(saved.active.queue.length,4);
    assert.equal(saved.active.topicId,topic);assert.equal(saved.active.subject,'math');
    assert.ok(saved.active.queue.every(q=>items.find(i=>i.id===q.itemId).math.operation===operation));
    assert.equal(await page.locator('.lesson-top h1').innerText(),title);
    assert.equal(await page.locator('.math-concept summary').count(),1);
  }
  // Recreate the old mixed topic using stable exercise IDs, including already-saved feedback.
  const oldItems=items.map(item=>['math-multiplication','math-division'].includes(item.topicId)?{...item,topicId:'math-groups'}:item);
  let legacy=startSession({...await load(),active:null},oldItems,{subject:'math',topicId:'math-groups',date:'2026-10-26'});
  legacy=submitAnswer(legacy,oldItems,items.find(i=>i.id===legacy.active.queue[0].itemId).answer,{date:'2026-10-26'});
  const write=await page.evaluate(async state=>{const current=await window.scholar.load();return window.scholar.save(state,current.account.activeProfileId);},legacy);
  assert.equal(write.ok,true);await app.close();await launch();
  await page.locator('[data-action=resume]').click();await page.locator('.feedback').waitFor();
  assert.equal(await page.locator('.lesson-top h1').innerText(),'Equal groups · saved lesson');
  assert.deepEqual(await load(),legacy,'legacy mixed lesson and existing answers survive restart');
  for(let cap=0;cap<20;cap++){
    const saved=await load();if(!saved.active)break;
    if(!saved.active.feedback){const answer=items.find(i=>i.id===saved.active.queue[saved.active.index].itemId).answer;await page.locator('.choice').filter({has:page.locator('span').filter({hasText:new RegExp(`^${answer}$`)})}).click();await page.locator('#answer-form button[type=submit]').click();await page.locator('.feedback').waitFor();}
    await page.locator('[data-action=next]').click();await page.waitForFunction(()=>!document.querySelector('[data-action=next]'));
  }
  assert.equal((await load()).active,null,'old mixed lesson can still be completed');
  assert.deepEqual(errors,[]);
  const report={ok:true,profileRestored:true,progressAndUnfinishedLessonRestored:true,noDuplicateAward:true,equationFirst:true,workedExplanationSeparate:true,splitLessons:true,letterChoicesAndShortcuts:true,legacyMixedLessonCompleted:true,errors,data};
  await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}finally{await app?.close().catch(()=>{});}
