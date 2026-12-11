// Development-only integration checks against the actual Electron application.
// Set SCHOLAR_PLAYWRIGHT to a local Playwright installation when it isn't in this project.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { items } from '../src/content.js';

const require = createRequire(import.meta.url);
const { _electron } = require(process.env.SCHOLAR_PLAYWRIGHT || 'playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'artifacts', 'ui-check');
await fs.mkdir(output,{recursive:true});
const data=await fs.mkdtemp(path.join(output,'learner-'));
const errors=[];const completed=[];
let desktop;let page;
const executable=process.env.SCHOLAR_EXECUTABLE || require('electron');
async function capture(name){
  await page.waitForTimeout(350); // Give Windows a composited frame after a DOM swap.
  const png=await desktop.evaluate(async({BrowserWindow})=>(await BrowserWindow.getAllWindows()[0].webContents.capturePage()).toPNG().toString('base64'));
  await fs.writeFile(path.join(output,name),Buffer.from(png,'base64'));
}
async function launch(){
  desktop=await _electron.launch({executablePath:executable,args:process.env.SCHOLAR_EXECUTABLE?['--ui-test']:[root,'--ui-test'],env:{...process.env,SCHOLAR_OTTER_DATA_DIR:data},timeout:30000});
  page=await desktop.firstWindow();
  await desktop.evaluate(({BrowserWindow})=>{const win=BrowserWindow.getAllWindows()[0];win.webContents.setBackgroundThrottling(false);win.showInactive();});
  page.on('pageerror',error=>errors.push(error.message));
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
}
const click=action=>page.locator(`[data-action="${action}"]`).first().click();
const read=()=>page.evaluate(async()=>{const r=await window.scholar.load();if(!r.ok)throw new Error(r.error);return r.state;});
async function stable(){await page.waitForFunction(()=>!document.querySelector('button[type=submit]:disabled'));}
async function begin(subject,topic){
  if(['english','tagalog'].includes(subject)){
    await page.locator('.subject-nav [data-subject="language"]').click();
    await page.locator(`.language-option[data-subject="${subject}"]`).click();
  }else if(subject==='python'){
    await page.locator('.subject-nav [data-subject="coding"]').click();
    await page.locator('.coding-option[data-subject="python"]').click();
    assert.equal(await page.locator('.back-link').innerText(),'Coding');
    assert.equal(await page.locator('.subject-nav [data-subject="coding"]').getAttribute('class'),'active');
  }else {
    await page.locator(`.subject-nav [data-subject="${subject}"]`).click();
    if(subject==='math')await page.locator('.math-option').click();
  }
  await page.locator(`[data-topic="${topic}"]`).click();
  await page.locator('#answer-form').waitFor();
}
async function answer(correct=true){
  const state=await read();const q=state.active.queue[state.active.index];const item=items.find(i=>i.id===q.itemId);
  const value=correct?item.answer:item.choices.find(c=>c!==item.answer);
  if(q.mode==='typed')await page.locator('#typed-answer').fill(value);
  else await page.locator('.choice').filter({has:page.locator('span').filter({hasText:new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}$`)})}).first().click();
  await page.locator('#answer-form button[type=submit]').click();
  await page.locator('.feedback').waitFor();
  assert.equal((await read()).active.feedback.correct,correct);
}
async function finish(){
  for(let cap=0;cap<24;cap++){
    const state=await read();if(!state.active)return;
    if(!state.active.feedback)await answer();
    await click('next');
    await page.waitForFunction(()=>!!document.querySelector('.summary')||!!document.querySelector('#answer-form'));
    // Each render follows a persisted reducer result, but wait until the old feedback is gone.
    await page.waitForFunction(()=>!document.querySelector('[data-action=next]'));
  }
  throw new Error('Session did not terminate.');
}
try{
  await launch();
  await capture('01-welcome.png');
  await page.locator('#learner-name').fill('Alex');
  await page.locator('input[value=adult]').check();
  await page.locator('#welcome-form button[type=submit]').click();
  await page.locator('.subject-grid').waitFor();
  assert.equal(await page.locator('.subject-card').count(),5);
  assert.equal(await page.locator('.subject-nav [data-subject=early-childhood]').count(),0);
  assert.equal(await page.locator('.subject-nav [data-action=reader]').count(),0);
  assert.equal(await page.locator('.subject-nav [data-subject=python]').count(),0);
  await page.locator('.subject-card[data-subject=coding]').click();
  assert.equal(await page.locator('h1').innerText(),'Coding');
  await capture('02b-coding-section.png');
  await page.locator('.coding-option').click();
  assert.equal(await page.locator('h1').innerText(),'Intro to Python');
  await page.locator('.back-link').click();
  assert.equal(await page.locator('h1').innerText(),'Coding');
  await click('home');
  await click('settings');
  await page.locator('#settings-age').selectOption('preschool');
  await page.locator('#settings-form button[type=submit]').click();
  await page.waitForFunction(()=>document.querySelector('#settings-age')?.value==='preschool'&&!document.querySelector('#settings-form button[type=submit]').disabled);
  await click('home');
  assert.equal(await page.locator('.subject-card').count(),6);
  const beforePlanned=await read();
  await page.locator('.subject-card[data-subject=early-childhood]').click();
  assert.equal(await page.locator('h1').innerText(),'Early Childhood');
  assert.match(await page.locator('#page-content').innerText(),/COMING LATER/);
  assert.equal(await page.locator('[data-action=lesson]').count(),0);
  assert.deepEqual(await read(),beforePlanned);
  await capture('02a-early-childhood.png');
  await click('home');
  await click('settings');
  await page.locator('#settings-age').selectOption('adult');
  await page.locator('#settings-form button[type=submit]').click();
  await page.waitForFunction(()=>document.querySelector('#settings-age')?.value==='adult'&&!document.querySelector('#settings-form button[type=submit]').disabled);
  await click('home');
  await page.locator('.subject-card[data-subject=language]').click();
  assert.equal(await page.locator('.language-option').count(),2);
  await click('home');
  await capture('02-studio.png');
  completed.push('Age onboarding, Language grouping, and planned Early Childhood section without practice or progress changes');

  await begin('math','math-addition');
  assert.equal(await page.locator('.board').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(36, 49, 46)');
  assert.equal(await page.locator('#question-prompt').evaluate(el=>getComputedStyle(el).color),'rgb(245, 243, 231)');
  await click('hint');
  await page.waitForFunction(()=>!document.querySelector('[data-action=hint]'));
  await answer(false);
  assert.equal((await read()).active.feedback.assisted,true);
  const practiced=(await read()).daily;
  await capture('03-math-feedback.png');
  await desktop.close();
  await launch();
  await click('resume');
  await page.locator('.feedback.error').waitFor();
  assert.deepEqual((await read()).daily,practiced);
  await finish();
  await page.locator('.summary').waitFor();
  assert.equal((await read()).sessions.length,1);
  completed.push('Hint, incorrect feedback, finite retry and restart without double award');

  for(let n=0;n<3;n++){await begin('math','math-addition');await finish();}
  await begin('math','math-addition');
  await page.locator('#typed-answer').waitFor();
  await answer();
  await finish();
  completed.push('Automatic progression to typed recall and typed grading');

  await click('settings');
  await page.locator('#settings-age').selectOption('child');
  await page.locator('#settings-form button[type=submit]').click();
  await stable();
  const count=(await read()).sessions.length;
  await begin('science','science-materials');
  const child=await page.locator('#question-prompt').innerText();
  await click('home');await click('settings');
  await page.locator('#settings-age').selectOption('adult');
  await page.locator('#settings-form button[type=submit]').click();
  await stable();await click('home');await click('resume');
  assert.notEqual(await page.locator('#question-prompt').innerText(),child);
  assert.equal((await read()).sessions.length,count);
  await finish();
  completed.push('Age-adapted context changes without lost skill');

  for(const [subject,topic] of [['english','english-words'],['tagalog','tagalog-greetings'],['bible','bible-foundations'],['python','python-variables']]){
    await begin(subject,topic);
    assert.equal(await page.locator('.board .bunting').count(),subject==='tagalog'?1:0);
    await capture(`04-${subject}.png`);
    await answer();await finish();
    completed.push(`${subject} lesson completed`);
  }

  // Regression: opening a starred explanation must preserve work already typed.
  for(let n=0;n<2;n++){await begin('bible','bible-foundations');await finish();}
  await begin('bible','bible-foundations');
  for(let n=0;n<5;n++){await answer();await click('next');await page.waitForFunction(()=>!document.querySelector('[data-action=next]'));}
  await page.locator('#typed-answer').fill('A thought I am writing');
  await page.locator('.board [data-action=christ-note]').first().click();
  await page.locator('#christ-note').waitFor();
  assert.equal(await page.locator('#typed-answer').inputValue(),'A thought I am writing');
  assert.equal((await read()).active.hintUsed,true);
  assert.ok((await page.locator('.priest-notes').innerText()).includes('KJV'));
  await capture('04-bible-star-notes.png');
  await answer();await finish();
  completed.push('Starred Christ connections, labeled translation notes, typed draft preserved');

  await page.locator('.subject-nav [data-subject=bible]').click();
  assert.equal(await page.locator('.subject-banner.bible').count(),0);
  assert.equal(await page.locator('.bible-gallery img').count(),2);
  await page.waitForFunction(()=>[...document.querySelectorAll('.bible-gallery img')].every(img=>img.complete&&img.naturalWidth>0));
  assert.ok(await page.locator('.bible-study-heading').evaluate(el=>el.getBoundingClientRect().top>document.querySelector('.bible-gallery').getBoundingClientRect().bottom));
  await capture('04-bible-gallery.png');
  await page.locator('.reader-launch').click();
  await page.locator('#reader-book').waitFor();
  assert.equal(await page.locator('.subject-nav [data-subject=bible]').getAttribute('class'),'active');
  assert.equal(await page.locator('.back-link').innerText(),'Bible Study');
  await page.locator('.back-link').click();
  assert.equal(await page.locator('h1').innerText(),'Bible Study');
  await page.locator('.reader-launch').click();
  await page.locator('#reader-book').waitFor();
  assert.equal(await page.locator('#reader-book option').count(),66);
  await page.locator('#reader-book').selectOption('john');
  await page.locator('#reader-chapter').selectOption('3');
  assert.ok((await page.locator('#verse-16').innerText()).includes('For God so loved the world'));
  await capture('04-kjv-reader.png');
  await page.locator('#bible-query').fill('For God so loved the world');
  await page.locator('#reader-search button').click();
  await page.locator('.verse-result').first().click();
  assert.equal(await page.locator('#reader-book').inputValue(),'john');
  assert.equal(await page.locator('#reader-chapter').inputValue(),'3');
  assert.ok(await page.locator('#verse-16').evaluate(el=>el.classList.contains('selected-verse')));
  await page.locator('#reader-book').selectOption('genesis');
  await page.locator('#reader-chapter').selectOption('50');
  await click('reader-next');
  assert.equal(await page.locator('#reader-book').inputValue(),'exodus');
  assert.equal(await page.locator('#reader-chapter').inputValue(),'1');
  completed.push('Full KJV reader, John 3:16, phrase search and cross-book navigation');

  await click('home');
  await desktop.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setSize(1280,720));
  const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
  assert.ok(dimensions.scroll<=dimensions.width);
  await capture('05-studio-1280.png');
  await begin('tagalog','tagalog-food');
  assert.ok(await page.locator('#answer-form button[type=submit]').isVisible());
  await capture('06-classroom-1280.png');
  await click('home');

  const networkBlocked=await page.evaluate(()=>fetch('https://example.com').then(()=>false,()=>true));
  assert.equal(networkBlocked,true);
  assert.equal(await page.evaluate(()=>typeof require==='undefined'&&typeof process==='undefined'),true);
  completed.push('1280×720 layout, offline request rejection, renderer isolation');

  // Test native-dialog cancellation through this dedicated test process only.
  await desktop.evaluate(({dialog})=>{dialog.showSaveDialog=async()=>({canceled:true});dialog.showOpenDialog=async()=>({canceled:true,filePaths:[]});});
  await click('settings');await click('export');await click('import');
  await page.locator('.modal [data-action=confirm]').click();
  await page.waitForTimeout(100);
  assert.equal((await read()).profile.ageBand,'adult');
  completed.push('Backup-dialog cancellation preserves saved state');

  assert.deepEqual(errors,[]);
  await fs.writeFile(path.join(output,'report.json'),JSON.stringify({ok:true,completed,errors,data,sessions:(await read()).sessions.length},null,2));
  console.log(JSON.stringify({ok:true,completed,errors,output},null,2));
}catch(error){
  if(page)await capture('failure.png').catch(()=>{});
  await fs.writeFile(path.join(output,'report.json'),JSON.stringify({ok:false,completed,error:error.stack,errors,data},null,2));
  throw error;
}finally{await desktop?.close().catch(()=>{});}

