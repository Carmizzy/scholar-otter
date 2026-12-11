import {validateState} from './schema.js';
import {newAccount,validateAccount,migrateAccount,accountState,accountInfo,addProfile,selectProfile,saveProfile} from './accounts.js';
import {createReportCards} from './report-cards.js';
import {items} from './content.js';

const MAX_BYTES=10*1024*1024;
const size=text=>new TextEncoder().encode(text).length;
function encode(account){
  if(!validateAccount(account))throw Error('Invalid account progress data. Your saved progress was not changed.');
  const text=JSON.stringify(account,null,2)+'\n';
  if(size(text)>MAX_BYTES)throw Error('Progress data is too large.');
  return text;
}
function decode(text){
  if(text===undefined)return {kind:'missing'};
  try{
    if(typeof text!=='string'||size(text)>MAX_BYTES)throw Error('Progress data is too large or unsupported.');
    const value=JSON.parse(text);
    if(!validateAccount(value)&&!validateState(value))throw Error('Invalid account or learner data.');
    return {kind:'valid',account:migrateAccount(value),legacy:value.version===1,text};
  }catch(error){return {kind:'invalid',reason:error.message};}
}
function storageError(error){
  if(error?.name==='QuotaExceededError')return 'Browser storage is full. Export a backup and free some space before trying again. Your previous progress is unchanged.';
  return error?.message||'Browser storage could not be accessed. Your saved progress has not been reset.';
}

/** Browser-only, origin-local storage. Every read/modify/write shares one IndexedDB transaction. */
export function createBrowserBridge(options={}){
  const factory=Object.hasOwn(options,'indexedDB')?options.indexedDB:globalThis.indexedDB;
  const databaseName=options.databaseName||'scholar-otter';
  let opening;
  let fileDialogOpen=false;
  // Only explicit load or an owned committed mutation refreshes this snapshot.
  // Report/export reads cannot authorize a save from an older renderer state.
  let observedText;
  function database(){
    if(!factory)return Promise.reject(Error('Browser storage is unavailable. Enable site storage to save your learning space.'));
    if(!opening)opening=new Promise((resolve,reject)=>{
      const request=factory.open(databaseName,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('records');
      request.onerror=()=>{opening=null;reject(request.error);};
      request.onblocked=()=>{opening=null;reject(Error('Another tab is blocking browser storage. Close other Scholar Otter tabs and try again.'));};
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>{db.close();opening=null;};
        resolve(db);
      };
    });
    return opening;
  }
  const result=current=>({state:current.text?accountState(current.account):null,account:accountInfo(current.account),warning:current.warning,recoveryRequired:current.recoveryRequired});
  async function transaction(operation,{observe=false}={}){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('records','readwrite');
      const store=tx.objectStore('records');
      let response,problem,completedText;
      tx.oncomplete=()=>{if(observe)observedText=completedText;resolve(response);};
      tx.onabort=()=>reject(problem||tx.error||Error('Browser storage transaction failed. Your previous progress is unchanged.'));
      tx.onerror=()=>{}; // onabort supplies the final transaction failure.
      const keys=['primary','backup','preserved-primary','preserved-backup'];
      const values={};let pending=keys.length;
      for(const key of keys){
        const request=store.get(key);
        request.onsuccess=()=>{values[key]=request.result;if(--pending===0)run();};
      }
      function run(){
        try{
          const preserve=(key,text,kind)=>{
            if(text===undefined||values[`preserved-${key}`]===text)return;
            store.put(text,`${kind}-${key}-${Date.now()}-${crypto.randomUUID()}`);
            store.put(text,`preserved-${key}`);
            values[`preserved-${key}`]=text;
          };
          const main=decode(values.primary),backup=decode(values.backup);
          const current={account:newAccount(),text:null,warning:null,recoveryRequired:false};
          if(main.kind==='valid'){
            current.account=main.account;current.text=main.legacy?encode(main.account):main.text;
            if(main.legacy){preserve('primary',main.text,'before-migration');store.put(current.text,'primary');}
          }else if(main.kind==='missing'&&backup.kind==='missing'){
            // No account exists until the first learner is explicitly created.
          }else{
            if(main.kind==='invalid')preserve('primary',values.primary,'unreadable');
            if(backup.kind==='valid'){
              current.account=backup.account;current.text=backup.legacy?encode(backup.account):backup.text;
              if(backup.legacy)preserve('backup',backup.text,'before-migration');
              store.put(current.text,'primary');
              current.warning='The latest browser progress could not be read. Your last valid backup was restored; the unreadable original was preserved in browser storage.';
            }else{
              if(backup.kind==='invalid')preserve('backup',values.backup,'unreadable');
              current.recoveryRequired=true;
              current.warning='Your browser progress could not be read. The original records were preserved. Restore a backup or choose Start fresh. Automatic saving is paused.';
            }
          }
          function commit(account,{allowRecovery=false,beforeImport=false}={}){
            if(current.recoveryRequired&&!allowRecovery)throw Error('Saving is paused to protect unreadable browser progress. Restore a backup or choose Start fresh.');
            const text=encode(account);
            if(beforeImport&&current.text)store.put(current.text,`before-import-${Date.now()}-${crypto.randomUUID()}`);
            if(backup.kind==='invalid')preserve('backup',values.backup,'unreadable');
            if(backup.kind==='valid'&&backup.legacy)preserve('backup',backup.text,'before-migration');
            store.put(current.text??text,'backup');store.put(text,'primary');
            Object.assign(current,{account,text,warning:null,recoveryRequired:false});
          }
          response=operation(current,commit);
          completedText=current.text;
        }catch(error){problem=error;tx.abort();}
      }
    });
  }
  const guarded=async action=>{try{return {ok:true,...await action()};}catch(error){return {ok:false,error:storageError(error)};}};
  const load=()=>guarded(()=>transaction(current=>result(current),{observe:true}));
  return Object.freeze({
    load,
    save(state,expectedProfileId,color){
      const expectedText=observedText;
      let snapshot;
      try{if(!validateState(state))throw Error('Invalid learner progress. Your saved progress was not changed.');snapshot=structuredClone(state);}catch(error){return Promise.resolve({ok:false,error:storageError(error)});}
      return guarded(()=>transaction((current,commit)=>{
        const next=saveProfile(current.account,snapshot,expectedProfileId,color);
        if(expectedText!==current.text)throw Error('Your saved progress changed in another tab or pending save. Reload this page before saving again. Your newer progress is unchanged.');
        commit(next);return result(current);
      },{observe:true}));
    },
    createProfile(details){
      let snapshot;try{snapshot=structuredClone(details);}catch(error){return Promise.resolve({ok:false,error:storageError(error)});}
      return guarded(()=>transaction((current,commit)=>{commit(addProfile(current.account,snapshot));return result(current);},{observe:true}));
    },
    switchProfile:id=>guarded(()=>transaction((current,commit)=>{commit(selectProfile(current.account,id));return result(current);},{observe:true})),
    reportCards:expectedProfileId=>guarded(()=>transaction(current=>{
      if(current.recoveryRequired)throw Error('Restore readable progress before opening report cards.');
      if(expectedProfileId!==current.account.activeProfileId)throw Error('The active profile changed. Reopen report cards from the owner profile.');
      return createReportCards(current.account,items);
    })),
    recover(){
      const expectedText=observedText;
      return guarded(()=>transaction((current,commit)=>{
        if(expectedText!==current.text)throw Error('Your saved progress changed while recovery was open. Reload this page before choosing Start fresh. Your restored progress is unchanged.');
        if(!current.recoveryRequired)throw Error('Your progress is readable. Reload this page to continue learning; Start fresh is only available for unreadable progress.');
        commit(newAccount(),{allowRecovery:true});return result(current);
      },{observe:true}));
    },
    dataPath:async()=>({ok:true,path:`This browser · IndexedDB · ${globalThis.location?.origin||'this website'} · not synced to the desktop app`}),
    exportProgress:()=>guarded(async()=>{
      const text=await transaction(current=>{if(!current.text||current.recoveryRequired)throw Error('There is no readable saved progress to export.');return current.text;});
      const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
      const anchor=document.createElement('a');anchor.href=url;anchor.download=`scholar-otter-backup-${new Date().toISOString().slice(0,10)}.json`;
      document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),60_000);
      return {};
    }),
    importProgress:()=>guarded(async()=>{
      if(fileDialogOpen)throw Error('Finish the current file dialog first.');
      fileDialogOpen=true;
      try{
        const file=await new Promise(resolve=>{
          const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;
          const finish=file=>{input.remove();resolve(file);};
          input.addEventListener('change',()=>finish(input.files[0]??null),{once:true});
          input.addEventListener('cancel',()=>finish(null),{once:true});
          document.body.append(input);input.click();
        });
        if(!file)return {cancelled:true};
        if(file.size>MAX_BYTES)throw Error('This backup is too large.');
        const imported=decode(await file.text());
        if(imported.kind!=='valid')throw Error(imported.reason||'This backup is invalid.');
        return await transaction((current,commit)=>{
          let account=imported.account;
          if(imported.legacy&&current.account.profiles.length){
            if(!account.profiles.length)throw Error('This legacy backup has no learner profile to add.');
            if(current.account.profiles.length>=accountInfo(current.account).profileLimit)throw Error('The Standard account already has five profiles.');
            account={...current.account,activeProfileId:account.activeProfileId,profiles:[...current.account.profiles,...account.profiles]};
          }
          commit(account,{allowRecovery:true,beforeImport:true});return result(current);
        },{observe:true});
      }finally{fileDialogOpen=false;}
    }),
  });
}
