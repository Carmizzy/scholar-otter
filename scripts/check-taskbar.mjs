// Read real Windows taskbar properties and native icons from an isolated test window.
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {_electron}=require(process.env.SCHOLAR_PLAYWRIGHT||'playwright');
const executable=path.resolve(process.env.SCHOLAR_EXECUTABLE);
const data=await fs.mkdtemp(path.resolve('artifacts/windows-icons/learner-'));
let desktop;
try {
  desktop=await _electron.launch({executablePath:executable,args:['--ui-test'],env:{...process.env,SCHOLAR_OTTER_DATA_DIR:data}});
  const page=await desktop.firstWindow();
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
  const handle=await desktop.evaluate(({BrowserWindow})=>{
    const window=BrowserWindow.getAllWindows()[0];window.showInactive();
    return window.getNativeWindowHandle().readBigUInt64LE().toString();
  });
  const result=execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.resolve('scripts/check-windows-icons.ps1'),'-Executable',executable,'-WindowHandle',handle,'-ExpectedAppId','ScholarOtter.Desktop'],{encoding:'utf8',windowsHide:true});
  const details=JSON.parse(await fs.readFile('artifacts/windows-icons/taskbar.json','utf8'));
  assert.equal(details.appId,'ScholarOtter.Desktop');
  assert.equal(details.name,'Scholar Otter');
  assert.equal(details.command,`"${executable}"`);
  assert.ok(details.icon.includes(executable));
  assert.equal(await page.title(),'Scholar Otter');
  console.log(result);
  console.log('PASS: branded Windows identity, executable icon, relaunch path, and startup.');
} finally {await desktop?.close();}
