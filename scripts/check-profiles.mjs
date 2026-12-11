import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {newState,startSession,submitAnswer} from '../src/engine.js';
import {items} from '../src/content.js';
const require=createRequire(import.meta.url);
const {_electron}=require(process.env.SCHOLAR_PLAYWRIGHT||'playwright');
const output=path.resolve('artifacts/profiles-check');await fs.mkdir(output,{recursive:true});
const data=await fs.mkdtemp(path.join(output,'learner-'));
const executable=process.env.SCHOLAR_EXECUTABLE||require('electron');
const root=process.cwd();const errors=[];let app;let page;
const current=()=>page.evaluate(()=>window.scholar.load());
const click=action=>page.locator(`[data-action="${action}"]`).first().click();
async function launch(){
  app=await _electron.launch({executablePath:executable,args:process.env.SCHOLAR_EXECUTABLE?['--ui-test']:[root,'--ui-test'],env:{...process.env,SCHOLAR_OTTER_DATA_DIR:data}});
  page=await app.firstWindow();page.on('pageerror',e=>errors.push(e.message));
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
  await app.evaluate(({BrowserWindow})=>{const win=BrowserWindow.getAllWindows()[0];win.webContents.setBackgroundThrottling(false);win.showInactive();});
}
async function capture(name){await page.waitForTimeout(350);const png=await app.evaluate(async({BrowserWindow})=>(await BrowserWindow.getAllWindows()[0].webContents.capturePage()).toPNG().toString('base64'));await fs.writeFile(path.join(output,name),Buffer.from(png,'base64'));}
async function createProfile(name,age='child'){
  await click('new-profile');await page.locator('#new-profile-name').fill(name);await page.locator('#new-profile-age').selectOption(age);
  await page.locator('#new-profile-form button[type=submit]').click();
  await page.waitForFunction(name=>document.querySelector('#settings-name')?.value===name,name);
}
async function switchTo(id){await page.locator(`[data-action=switch-profile][data-profile="${id}"]`).click();await page.waitForFunction(id=>document.querySelector(`.profile-row[data-profile-id="${id}"] .active-profile`)!==null,id);}
async function assertNavColor(color){
  assert.equal(await page.locator('.breadcrumb').count(),0);
  const borders=await page.locator('.sidebar .nav button').evaluateAll(nodes=>nodes.map(el=>({color:getComputedStyle(el).borderColor,width:getComputedStyle(el).borderWidth,style:getComputedStyle(el).borderStyle})));
  assert.ok(borders.length>=8);assert.ok(borders.every(border=>border.color===color&&border.width==='1px'&&border.style==='solid'));
}
try{
  // Seed a genuine legacy v1 saved answer and unfinished lesson, not an empty demo.
  let legacy={...newState(),profile:{name:'Carmine',ageBand:'adult'}};
  legacy=startSession(legacy,items,{subject:'math',topicId:'math-addition',date:'2026-10-26'});
  legacy=submitAnswer(legacy,items,'5',{date:'2026-10-26'});
  const original=JSON.stringify(legacy,null,2)+'\n';await fs.writeFile(path.join(data,'progress.json'),original);
  await launch();
  let snapshot=await current();assert.equal(snapshot.ok,true);assert.deepEqual(snapshot.state,legacy);
  assert.equal(snapshot.account.profiles.length,1);assert.equal(snapshot.account.activeColor,'#38AFCD');
  const carmineId=snapshot.account.activeProfileId;
  await assertNavColor('rgb(56, 175, 205)');
  assert.equal(await page.locator('.subject-nav [data-subject=early-childhood]').count(),0);
  await click('reports');
  await page.getByText('Create another profile in Preferences to see its report card here.').waitFor();
  assert.equal(await page.locator('.learner-report').count(),0);
  const archived=(await fs.readdir(data)).find(name=>name.startsWith('progress.before-migration-'));
  assert.ok(archived);assert.equal(await fs.readFile(path.join(data,archived),'utf8'),original);
  assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(169, 175, 182)');
  await click('settings');assert.equal(await page.locator('.profile-row').count(),1);
  await page.locator('#theme-hex').fill('#FF0000');
  await page.locator('#theme-brightness').focus();
  await page.locator('#theme-brightness').press('Home');
  assert.equal(await page.locator('#profile-color').inputValue(),'#000000');
  await page.locator('#theme-brightness').press('End');
  assert.equal(await page.locator('#profile-color').inputValue(),'#FF0000');
  await page.locator('#theme-hex').fill('#A552CC');
  await page.locator('#settings-form button[type=submit]').click();
  await page.waitForFunction(()=>document.querySelector('#profile-color')?.value==='#A552CC');
  snapshot=await current();assert.equal(snapshot.account.activeColor,'#A552CC');
  await assertNavColor('rgb(165, 82, 204)');

  await createProfile('Maya','preschool');
  snapshot=await current();const mayaId=snapshot.account.activeProfileId;
  assert.notEqual(mayaId,carmineId);assert.equal(snapshot.state.active,null);assert.equal(snapshot.account.activeColor,'#38AFCD');
  await assertNavColor('rgb(56, 175, 205)');
  assert.equal(await page.locator('[data-action=reports]').count(),0);
  assert.equal(await page.locator('.subject-nav [data-subject=early-childhood]').count(),1);
  const deniedReport=await page.evaluate(id=>window.scholar.reportCards(id),mayaId);assert.equal(deniedReport.ok,false);
  const spoofedReport=await page.evaluate(id=>window.scholar.reportCards(id),carmineId);assert.equal(spoofedReport.ok,false);
  await click('progress');
  assert.equal(await page.locator('h1').innerText(),'Your progress');
  assert.equal(await page.locator('.learner-report').count(),0);
  await click('settings');
  assert.deepEqual(snapshot.state.items,{});
  assert.equal(await page.locator('.color-wheel').count(),1);
  // Use both actual wheel and keyboard controls; save the resulting profile color.
  const wheel=page.locator('.color-wheel');const bounds=await wheel.boundingBox();
  await wheel.click({position:{x:bounds.width*.8,y:bounds.height*.5}});
  await wheel.press('ArrowRight');
  const mayaColor=await page.locator('#profile-color').inputValue();assert.notEqual(mayaColor,'#38AFCD');
  await page.locator('#settings-form button[type=submit]').click();
  await page.waitForFunction(color=>document.querySelector('#profile-color')?.value===color,mayaColor);
  await capture('01-profiles-and-color-wheel.png');
  await click('home');await page.locator('.subject-card[data-subject=science]').click();await page.locator('[data-topic=science-materials]').click();
  await page.locator('#answer-form').waitFor();await page.locator('.choice').filter({has:page.locator('span').filter({hasText:/^solid$/})}).click();await page.locator('#answer-form button[type=submit]').click();await page.locator('.feedback').waitFor();
  const mayaSaved=(await current()).state;
  await click('settings');await switchTo(carmineId);
  snapshot=await current();assert.deepEqual(snapshot.state,legacy);assert.equal(snapshot.account.activeColor,'#A552CC');
  await click('reports');
  await page.locator('.learner-report').waitFor();
  assert.equal(await page.locator('.learner-report').count(),1);
  assert.equal(await page.locator('.learner-report h2').innerText(),'Maya');
  const mayaReport=await page.evaluate(async id=>(await window.scholar.reportCards(id)).learners[0],carmineId);
  assert.equal(mayaReport.answersPracticed,1);assert.equal(mayaReport.report.bySubject.science.practiced,1);
  assert.equal(mayaReport.report.completedSessions,0);assert.equal(mayaReport.unfinished.subject,'science');
  assert.match(await page.locator('.learner-report').innerText(),/Saved lesson in Science/);
  assert.equal((await current()).account.activeProfileId,carmineId);
  await capture('06-owner-report-cards.png');
  await click('home');await click('resume');await page.locator('.feedback').waitFor();
  assert.equal(await page.locator('#question-prompt').innerText(),'2 + 3 = x');
  assert.equal(await page.locator('.board').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(36, 49, 46)');
  await capture('02-custom-profile-classroom.png');
  await click('settings');await switchTo(mayaId);assert.deepEqual((await current()).state,mayaSaved);
  assert.equal((await current()).account.activeColor,mayaColor);
  await app.close();await launch();
  snapshot=await current();assert.equal(snapshot.account.activeProfileId,mayaId);assert.equal(snapshot.account.activeColor,mayaColor);assert.deepEqual(snapshot.state,mayaSaved);
  await click('settings');
  for(const name of ['Learner Three','Learner Four','Learner Five'])await createProfile(name);
  assert.equal(await page.locator('.profile-row').count(),5);
  assert.equal(await page.locator('[data-action=new-profile]').isDisabled(),true);
  const denied=await page.evaluate(()=>window.scholar.createProfile({name:'Sixth',ageBand:'adult'}));assert.equal(denied.ok,false);
  assert.equal((await current()).account.profiles.length,5);
  await capture('03-standard-five-profile-limit.png');
  await switchTo(carmineId);assert.deepEqual((await current()).state,legacy);
  await click('reports');await page.locator('.learner-report').first().waitFor();
  assert.equal(await page.locator('.learner-report').count(),4);
  await click('home');
  await page.evaluate(()=>window.scrollTo(0,0));
  assert.ok((await page.locator('.brand img').getAttribute('src')).includes('logo.png'));
  await capture('04-new-logo-home.png');
  await page.locator('.subject-nav [data-subject=bible]').click();
  assert.equal(await page.locator('.bible-art img').evaluate(el=>el.complete&&el.naturalWidth>0),true);
  await page.evaluate(()=>window.scrollTo(0,0));
  await capture('05-bible-study-art.png');
  assert.deepEqual(errors,[]);
  const report={ok:true,legacyMigrationPreservesProgress:true,originalArchived:true,defaultRiverBlue:true,grayBackground:true,independentLearners:true,wheelAndKeyboard:true,brightnessRetainsHueAtZero:true,perProfileColorRestores:true,restartRestoresActiveLearner:true,fiveProfileLimitUIandIPC:true,equationLayoutRetained:true,chalkboardUnaffectedByCustomAccent:true,newLogo:true,bibleStudyArtwork:true,sidebarBoxesUseProfileColor:true,breadcrumbRemoved:true,earlyChildhoodOnlyFiveAndUnder:true,ownerReportsAllOtherProfiles:true,reportAccessRejectedForNonOwner:true,errors,data};
  await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}catch(error){if(page)await capture('failure.png').catch(()=>{});await fs.writeFile(path.join(output,'report.json'),JSON.stringify({ok:false,error:error.stack,errors,data},null,2));throw error;}
finally{await app?.close().catch(()=>{});}
