import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {createSiteServer} from '../server/site-server.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.SCHOLAR_PLAYWRIGHT||'C:/Users/pwkmi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const server=createSiteServer({port:0});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch({channel:'chrome',headless:true});
  const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:960}});
  const page=await context.newPage();
  const captures=path.resolve('artifacts/web-check');await mkdir(captures,{recursive:true});
  const url=`http://127.0.0.1:${server.address().port}`;
  await page.goto(url);
  assert.equal(await page.evaluate(async()=>{try{return typeof(await import('/src/browser-store.js')).createBrowserBridge;}catch{return 'missing';}}),'function','browser bridge must be available');
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  async function checkBrand(selector){
    const brand=page.locator(selector);
    assert.equal(await brand.locator('.brand-tag').count(),1,'prominent wordmark includes the new tagline');
    assert.equal(await brand.locator('.brand-tag').textContent(),'No Grades, Just Learning');
    assert.equal((await brand.locator('.brand-name,.welcome-name').textContent()).replace(/\s/g,''),'ScholarOtter');
    assert.deepEqual(await brand.locator('.brand-initial').evaluateAll(nodes=>nodes.map(node=>({text:node.textContent,color:getComputedStyle(node).color}))),[{text:'S',color:'rgb(56, 175, 205)'},{text:'O',color:'rgb(56, 175, 205)'}]);
    assert.notEqual(await brand.locator('.brand-name,.welcome-name').evaluate(node=>getComputedStyle(node).color),'rgb(56, 175, 205)','only the initials use the fixed brand blue');
  }
  await checkBrand('.welcome-brand');
  await page.screenshot({path:path.join(captures,'website-welcome-brand.png'),fullPage:true,animations:'disabled'});
  await page.locator('#learner-name').fill('Website learner');
  await page.locator('input[name=ageBand][value=preschool]').check();
  await page.locator('#welcome-form button[type=submit]').click();
  await page.locator('.sidebar').waitFor();
  assert.equal(await page.locator('.subject-nav [data-subject=early-childhood]').count(),1);
  await page.reload();await page.locator('.sidebar').waitFor();
  assert.match(await page.locator('.profile-mini').innerText(),/Website learner/);
  await checkBrand('.sidebar .brand');
  await page.locator('[data-action=settings]').first().click();
  await page.locator('#theme-hex').fill('#A552CC');
  await page.locator('#settings-form button[type=submit]').click();
  await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()==='#A552CC');
  await checkBrand('.sidebar .brand');
  for(const width of [1440,1100]){
    await page.setViewportSize({width,height:960});
    const fit=await page.locator('.sidebar .brand-tag').evaluate(node=>{const rect=node.getBoundingClientRect();return {font:Number.parseFloat(getComputedStyle(node).fontSize),fits:node.scrollWidth<=node.clientWidth&&rect.right<=node.closest('.sidebar').getBoundingClientRect().right-15};});
    assert.ok(fit.font>=11&&fit.fits,`brand tagline must stay legible inside sidebar at viewport ${width}`);
    if(width===1100)await page.locator('.sidebar').screenshot({path:path.join(captures,'website-narrow-brand.png'),animations:'disabled'});
  }
  await page.setViewportSize({width:1440,height:960});
  await page.locator('#theme-hex').fill('#38AFCD');await page.locator('#settings-form button[type=submit]').click();
  await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()==='#38AFCD');
  await page.locator('[data-action=home]').first().click();
  await page.screenshot({path:path.join(captures,'website-studio.png'),fullPage:true,animations:'disabled'});
  assert.equal(await page.locator('.bible-home-card p').innerText(),'Explore pre-history. Read and understand the stories that shaped our ancestors and the lessons that continue to shape us today');
  await page.locator('.bible-card-reader').click();await page.locator('#reader-book').waitFor();
  assert.match(await page.locator('#verse-1').innerText(),/In the beginning/);
  await page.locator('.back-link').click();await page.locator('.bible-title-reader h1').waitFor();
  await page.locator('[data-action=home]').first().click();
  await page.locator('[data-action=subject][data-subject=math]').first().click();
  assert.equal(await page.locator('.topic-card').count(),0,'Mathematics opens its subsection cards');
  assert.equal(await page.locator('.math-option h3').innerText(),'Beginner Math');
  await page.screenshot({path:path.join(captures,'math-subsection.png'),fullPage:true,animations:'disabled'});
  await page.locator('.math-option').click();
  assert.equal(await page.locator('.subject-banner h1').innerText(),'Beginner Math');
  assert.deepEqual(await page.locator('.topic-card h3').allTextContents(),['Addition +','Subtraction -','Multiplication *','Division /']);
  assert.equal(await page.locator('[data-topic=math-addition] p').innerText(),'Put numbers together and find the total.');
  assert.equal(await page.locator('.subject-nav [data-subject=math]').getAttribute('class'),'active');
  await page.locator('.back-link').click();
  await page.locator('.math-option').click();
  const readUiState=()=>page.evaluate(async()=>{const api=(await import('/src/browser-store.js')).createBrowserBridge();return (await api.load()).state;});
  const beforeSlides=await readUiState();
  await page.evaluate(()=>{window.originalMathLiveRegion=document.querySelector('.math-slide-content');window.originalNextSlide=document.querySelector('[aria-label="Next concept slide"]');});
  assert.equal(await page.getByRole('button',{name:'Previous concept slide',exact:true}).isEnabled(),false);
  for(let i=0;i<9;i++){
    assert.equal(await page.locator('.math-slide-controls>span').innerText(),`Slide ${i+1} of 9`);
    if(i<8)await page.getByRole('button',{name:'Next concept slide',exact:true}).click();
  }
  assert.equal(await page.getByRole('button',{name:'Next concept slide',exact:true}).isEnabled(),false);
  assert.ok(await page.evaluate(()=>originalMathLiveRegion===document.querySelector('.math-slide-content')&&originalNextSlide===document.querySelector('[aria-label="Next concept slide"]')),'slide changes preserve the live region and controls');
  await page.getByRole('button',{name:'Division',exact:true}).click();
  await page.getByRole('button',{name:'Next concept slide',exact:true}).click();
  assert.equal(await page.locator('.math-fraction').innerText(),'12\n3');
  await page.screenshot({path:path.join(captures,'division-symbols.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'Multiplication',exact:true}).click();
  await page.getByRole('button',{name:'Next concept slide',exact:true}).click();
  assert.match(await page.locator('.math-slide-content').innerText(),/×, \* and the centered dot ·/);
  const layout=await page.locator('.beginner-banner').evaluate(el=>{const icon=el.querySelector(':scope > .subject-art').getBoundingClientRect();const slides=el.querySelector('.math-slideshow').getBoundingClientRect();return{iconRight:icon.right,slideLeft:slides.left};});
  assert.ok(layout.iconRight<layout.slideLeft,'math icon sits to the left of the slideshow');
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'slideshow fits a narrow screen');
  await page.screenshot({path:path.join(captures,'math-slideshow-narrow.png'),fullPage:true,animations:'disabled'});
  await page.setViewportSize({width:1440,height:960});
  assert.deepEqual(await readUiState(),beforeSlides,'concept slides do not alter practice progress');
  await page.getByRole('button',{name:'Addition',exact:true}).click();
  await page.screenshot({path:path.join(captures,'beginner-math-lessons.png'),fullPage:true,animations:'disabled'});
  await page.locator('[data-action=lesson]').first().click();
  assert.equal(await page.locator('.lesson-top h1').innerText(),'Addition +');
  assert.deepEqual(await page.locator('.choice-key').allTextContents(),['A','B','C','D']);
  for(const letter of ['a','b','C','d']){await page.keyboard.press(letter);assert.equal(await page.locator('.choice.selected .choice-key').innerText(),letter.toUpperCase());}
  await page.locator('[data-action=choice]').first().click();
  await page.locator('#answer-form button[type=submit]').click();
  await page.locator('[data-action=next]').waitFor();
  await page.reload();await page.locator('[data-action=resume]').first().click();
  await page.locator('[data-action=next]').waitFor();
  await page.locator('[data-action=subject][data-subject=bible]').first().click();
  assert.equal(await page.locator('.subject-banner.bible').count(),0);
  assert.equal(await page.locator('.bible-gallery img').count(),2);
  await page.waitForFunction(()=>[...document.querySelectorAll('.bible-gallery img')].every(img=>img.complete&&img.naturalWidth>0));
  const galleryLayout=await page.locator('.bible-gallery').evaluate(el=>{const [left,right]=[...el.querySelectorAll('figure')].map(x=>x.getBoundingClientRect());const title=document.querySelector('.bible-title-reader').getBoundingClientRect();const heading=document.querySelector('.bible-title-reader h1').getBoundingClientRect();const reader=document.querySelector('.bible-reader-button').getBoundingClientRect();return{sideBySide:left.right<right.left&&Math.abs(left.top-right.top)<1,titleBelow:title.top>left.bottom,iconBeside:reader.left>heading.right};});
  assert.deepEqual(galleryLayout,{sideBySide:true,titleBelow:true,iconBeside:true});
  await page.screenshot({path:path.join(captures,'bible-gallery.png'),fullPage:true,animations:'disabled'});
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:path.join(captures,'bible-gallery-narrow.png'),fullPage:true,animations:'disabled'});
  await page.setViewportSize({width:1440,height:960});
  const beforeReader=await readUiState();
  await page.locator('.bible-reader-button svg').click();
  await page.locator('#reader-book').waitFor();
  assert.match(await page.locator('#verse-1').innerText(),/In the beginning/);
  assert.deepEqual(await readUiState(),beforeReader,'opening the Bible leaves the unfinished lesson and saved progress intact');
  assert.deepEqual(errors,[]);
  const attach=async p=>p.evaluate(async()=>{window.testBridge=(await import('/src/browser-store.js')).createBrowserBridge({databaseName:'storage-integration'});});
  await attach(page);
  let loaded=await page.evaluate(()=>testBridge.load());assert.equal(loaded.ok,true);assert.equal(loaded.state,null);
  loaded=await page.evaluate(()=>testBridge.createProfile({name:'Owner',ageBand:'adult',color:'#A552CC'}));
  assert.equal(loaded.account.profiles.length,1);const owner=loaded.account.activeProfileId;
  assert.equal(loaded.account.activeColor,'#A552CC');
  const other=await context.newPage();await other.goto(url);await attach(other);
  // Both tabs open the same profile. A saved answer in one must survive a stale save in the other.
  await other.evaluate(async()=>{window.staleSnapshot=await testBridge.load();});
  const advanced=await page.evaluate(async()=>{
    const {startSession,submitAnswer}=await import('/src/engine.js');const {items}=await import('/src/content.js');
    const snapshot=await testBridge.load();
    let next=startSession(snapshot.state,items,{subject:'math',topicId:'math-addition',date:'2026-10-26'});
    next=submitAnswer(next,items,'5',{date:'2026-10-26'});
    return testBridge.save(next,snapshot.account.activeProfileId);
  });
  assert.equal(advanced.ok,true);assert.equal(advanced.state.active.answered,1);
  // Reports are a read from the current account, not permission to overwrite it with stale renderer state.
  assert.equal((await other.evaluate(owner=>testBridge.reportCards(owner),owner)).ok,true);
  const readDownload=other.waitForEvent('download');assert.equal((await other.evaluate(()=>testBridge.exportProgress())).ok,true);await readDownload;
  const staleSameProfile=await other.evaluate(()=>testBridge.save(staleSnapshot.state,staleSnapshot.account.activeProfileId));
  assert.equal(staleSameProfile.ok,false,'same-profile stale save must not erase a recorded answer');
  assert.match(staleSameProfile.error,/reload/i);
  assert.equal((await page.evaluate(()=>testBridge.load())).state.active.answered,1);
  // An explicit refresh permits a new save; the owning bridge can then make sequential saves.
  const refreshed=await other.evaluate(async()=>{const latest=await testBridge.load();window.savedSnapshot=await testBridge.save(latest.state,latest.account.activeProfileId,'#009900');return savedSnapshot;});
  assert.equal(refreshed.ok,true);assert.equal(refreshed.state.active.answered,1);
  const sequential=await other.evaluate(()=>testBridge.save(savedSnapshot.state,savedSnapshot.account.activeProfileId,'#A552CC'));
  assert.equal(sequential.ok,true);assert.equal(sequential.account.activeColor,'#A552CC');
  const queued=await other.evaluate(async()=>{
    const {advanceSession,submitAnswer}=await import('/src/engine.js');const {items}=await import('/src/content.js');
    const snapshot=await testBridge.load();
    const next=submitAnswer(advanceSession(snapshot.state),items,'5',{date:'2026-10-26'});
    return Promise.all([testBridge.save(next,snapshot.account.activeProfileId),testBridge.save(snapshot.state,snapshot.account.activeProfileId)]);
  });
  assert.equal(queued[0].ok,true);assert.equal(queued[0].state.active.answered,2);
  assert.equal(queued[1].ok,false,'a queued save must retain its invocation-time baseline and reject an older answer snapshot');
  assert.match(queued[1].error,/reload/i);
  assert.equal((await other.evaluate(()=>testBridge.load())).state.active.answered,2,'the first queued save must not lose its recorded answer');
  loaded=await other.evaluate(()=>testBridge.createProfile({name:'Little learner',ageBand:'preschool'}));const child=loaded.account.activeProfileId;
  const stale=await page.evaluate(async owner=>{const s=(await testBridge.load()).state;return testBridge.save({...s,profile:{name:'Wrong learner',ageBand:'adult'}},owner);},owner);
  assert.equal(stale.ok,false);assert.match(stale.error,/active profile changed/i);
  assert.equal((await page.evaluate(()=>testBridge.load())).state.profile.name,'Little learner');
  assert.equal((await page.evaluate(child=>testBridge.reportCards(child),child)).ok,false);
  const switched=await page.evaluate(owner=>testBridge.switchProfile(owner),owner);
  assert.equal((await page.evaluate(snapshot=>testBridge.save(snapshot.state,snapshot.account.activeProfileId),switched)).ok,true,'switching must refresh the bridge save baseline');
  assert.equal((await page.evaluate(owner=>testBridge.reportCards(owner),owner)).learners[0].name,'Little learner');
  await page.reload();await attach(page);loaded=await page.evaluate(()=>testBridge.load());
  assert.equal(loaded.state.profile.name,'Owner');assert.equal(loaded.account.activeColor,'#A552CC');
  for(let i=0;i<3;i++)assert.equal((await page.evaluate(i=>testBridge.createProfile({name:`Learner ${i}`,ageBand:'child'}),i)).ok,true);
  assert.equal((await page.evaluate(()=>testBridge.createProfile({name:'Sixth',ageBand:'child'}))).ok,false);
  const beforeInvalid=await page.evaluate(()=>testBridge.load());
  assert.equal((await page.evaluate(()=>testBridge.save({version:99}))).ok,false);
  assert.deepEqual((await page.evaluate(()=>testBridge.load())).account,beforeInvalid.account);
  // Real browser file picker/download verify the backup boundary and legacy import.
  const downloadPromise=page.waitForEvent('download');await page.evaluate(()=>testBridge.exportProgress());const download=await downloadPromise;
  const exported=JSON.parse(await readFile(await download.path(),'utf8'));assert.equal(exported.profiles.length,5);
  const chooserPromise=page.waitForEvent('filechooser');const importing=page.evaluate(()=>testBridge.importProgress());
  await (await chooserPromise).setFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"version":99}')});
  assert.equal((await importing).ok,false);assert.equal((await page.evaluate(()=>testBridge.load())).account.profiles.length,5);
  async function importValue(value){const choosing=page.waitForEvent('filechooser');const result=page.evaluate(()=>testBridge.importProgress());await(await choosing).setFiles({name:'progress.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))});return result;}
  assert.equal((await importValue(exported.profiles[0].state)).ok,false,'legacy import must respect five-profile limit');
  const one={...exported,activeProfileId:owner,profiles:[exported.profiles[0]]};assert.equal((await importValue(one)).ok,true);
  const legacyImported=await importValue(exported.profiles[1].state);assert.equal(legacyImported.ok,true);
  assert.equal((await page.evaluate(snapshot=>testBridge.save(snapshot.state,snapshot.account.activeProfileId),legacyImported)).ok,true,'a successful import must refresh the bridge save baseline');
  assert.equal((await page.evaluate(()=>testBridge.load())).account.profiles.length,2);
  const beforeQuota=await page.evaluate(()=>testBridge.load());
  const quota=await page.evaluate(async()=>{
    const snapshot=await testBridge.load();const original=IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put=function(value,key){if(key==='primary')throw new DOMException('Disk full','QuotaExceededError');return original.call(this,value,key);};
    try{return await testBridge.save({...snapshot.state,profile:{...snapshot.state.profile,name:'Must not save'}},snapshot.account.activeProfileId);}finally{IDBObjectStore.prototype.put=original;}
  });
  assert.equal(quota.ok,false);assert.match(quota.error,/storage is full/i);
  assert.equal((await page.evaluate(snapshot=>testBridge.save(snapshot.state,snapshot.account.activeProfileId),beforeQuota)).ok,true,'an aborted write must not advance the bridge save baseline');
  assert.deepEqual((await page.evaluate(()=>testBridge.load())).account,beforeQuota.account,'failed writes must roll back the full transaction');
  // Corrupt the actual stored record; recovery must preserve it and use the rolling backup.
  await page.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('storage-integration');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});await new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').put('{bad json','primary');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();});
  loaded=await page.evaluate(()=>testBridge.load());assert.equal(loaded.ok,true);assert.match(loaded.warning,/backup.*restored/i);assert.equal(loaded.account.profiles.length,2);
  const preserved=await page.evaluate(async()=>{const db=await new Promise(resolve=>{const r=indexedDB.open('storage-integration');r.onsuccess=()=>resolve(r.result);});const values=await new Promise(resolve=>{const r=db.transaction('records').objectStore('records').getAll();r.onsuccess=()=>resolve(r.result);});db.close();return values;});assert.ok(preserved.includes('{bad json'));
  assert.equal((await page.evaluate(async()=>{const b=(await import('/src/browser-store.js')).createBrowserBridge({indexedDB:null});return b.load();})).ok,false,'storage unavailable must not reset progress');
  assert.match((await page.evaluate(()=>testBridge.dataPath())).path,/browser|IndexedDB/i);
  const corruptBoth=()=>page.evaluate(async()=>{const db=await new Promise(resolve=>{const r=indexedDB.open('storage-integration');r.onsuccess=()=>resolve(r.result);});await new Promise(resolve=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').put('unreadable primary','primary');tx.objectStore('records').put('unreadable backup','backup');tx.oncomplete=resolve;});db.close();});
  await corruptBoth();
  loaded=await page.evaluate(()=>testBridge.load());assert.equal(loaded.recoveryRequired,true);
  assert.equal((await page.evaluate(()=>testBridge.createProfile({name:'Do not reset',ageBand:'adult'}))).ok,false);
  // A recovery screen in one tab cannot reset a valid account restored in another.
  const restoringChooser=other.waitForEvent('filechooser');const restoring=other.evaluate(()=>testBridge.importProgress());
  await(await restoringChooser).setFiles({name:'valid-account.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(one))});
  assert.equal((await restoring).ok,true);
  const staleRecovery=await page.evaluate(()=>testBridge.recover());
  assert.equal(staleRecovery.ok,false,'a stale recovery screen must not erase an account restored by another tab');
  assert.match(staleRecovery.error,/reload/i);
  assert.equal((await page.evaluate(()=>testBridge.load())).state.profile.name,'Owner');
  assert.equal((await page.evaluate(()=>testBridge.recover())).ok,false,'readable account data must not be reset through the corruption-recovery API');
  await corruptBoth();
  assert.equal((await page.evaluate(()=>testBridge.load())).recoveryRequired,true);
  const recoveryQuota=await page.evaluate(async()=>{
    const original=IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put=function(value,key){if(key==='primary')throw new DOMException('Disk full','QuotaExceededError');return original.call(this,value,key);};
    try{return await testBridge.recover();}finally{IDBObjectStore.prototype.put=original;}
  });
  assert.equal(recoveryQuota.ok,false);assert.match(recoveryQuota.error,/storage is full/i);
  assert.equal((await page.evaluate(()=>testBridge.load())).recoveryRequired,true,'failed recovery must retain unreadable originals and require recovery');
  assert.equal((await page.evaluate(()=>testBridge.recover())).ok,true);
  assert.equal((await page.evaluate(()=>testBridge.load())).account.profiles.length,0);
  await context.close();
  console.log('Browser storage: shared UI creation/reload, early childhood, unfinished lesson, KJV, persistence, colors, cross-tab same/different-profile stale saves, report/export read isolation, explicit refresh, sequential owned saves, owner reports, five-profile limit, export/import, quota rollback, rolling backup, corruption preservation, explicit recovery and unavailable storage passed.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
