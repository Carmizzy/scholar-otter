import { app, BrowserWindow, ipcMain, dialog, session } from 'electron';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import { createStore } from './store.js';
import { newState } from '../src/engine.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(root, 'index.html');
const entryUrl = pathToFileURL(entry).href;
const argument = name => process.argv.find(value => value.startsWith(`${name}=`))?.slice(name.length + 1);
const smokeMode = process.argv.some(value => value === '--smoke-test' || value.startsWith('--smoke-test='));
const uiTestMode = process.argv.includes('--ui-test');
const smokeReport = path.resolve(argument('--smoke-report') ?? argument('--smoke-test') ?? path.join(process.cwd(), 'artifacts', 'desktop-smoke.json'));
const smokeScreenshot = path.resolve(argument('--smoke-screenshot') ?? path.join(path.dirname(smokeReport), 'desktop-smoke.png'));
const remoteRequests = [];
const rendererErrors = [];
let mainWindow;
let fileDialogOpen = false;

app.setName('Scholar Otter');
// A stable branded identity avoids reusing the original prototype's taskbar cache.
const windowsAppId = 'ScholarOtter.Desktop';
app.setAppUserModelId(windowsAppId);
// A private test directory allows verification without touching a learner's progress.
if (process.env.SCHOLAR_OTTER_DATA_DIR && (!app.isPackaged || smokeMode || uiTestMode)) {
  app.setPath('userData', path.resolve(process.env.SCHOLAR_OTTER_DATA_DIR));
} else {
  app.setPath('userData', path.join(app.getPath('appData'), 'Scholar Otter'));
}
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-domain-reliability');
app.commandLine.appendSwitch('no-default-browser-check');
app.enableSandbox();

const haveLock = smokeMode || app.requestSingleInstanceLock();
if (!haveLock) app.quit();
else {
  app.on('second-instance', () => {
    if (mainWindow?.isMinimized()) mainWindow.restore();
    mainWindow?.focus();
  });
  app.whenReady().then(start).catch(async error => {
    if (smokeMode) await reportSmoke({ ok: false, error: error.message });
    else dialog.showErrorBox('Scholar Otter could not start', error.message);
    app.exit(1);
  });
}

function trustedSender(event) {
  return mainWindow && !mainWindow.isDestroyed()
    && event.sender === mainWindow.webContents
    && event.senderFrame === mainWindow.webContents.mainFrame
    && event.senderFrame.url === entryUrl;
}

function handler(channel, action) {
  ipcMain.handle(channel, async (event, ...args) => {
    try {
      if (!trustedSender(event)) throw new Error('This page cannot access local progress.');
      return await action(...args);
    } catch (error) {
      return { ok: false, error: error.message || 'The operation could not be completed.' };
    }
  });
}

function localAppResource(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'file:') return false;
    const relative = path.relative(root, fileURLToPath(parsed));
    return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative)
      && (relative === 'index.html' || /^(src|assets)[\\/]/.test(relative));
  } catch { return false; }
}

async function start() {
  const localSession = session.defaultSession;
  localSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  localSession.setPermissionCheckHandler(() => false);
  localSession.on('will-download', event => event.preventDefault());
  localSession.webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, (details, callback) => {
    const allowed = localAppResource(details.url);
    if (!allowed && smokeMode && remoteRequests.length < 100) remoteRequests.push({ url: details.url, blocked: true });
    callback({ cancel: !allowed });
  });
  const store = createStore(app.getPath('userData'));
  let mayQuit = false;
  app.on('before-quit', event => {
    if (mayQuit) return;
    event.preventDefault();
    store.flush().finally(() => { mayQuit = true; app.quit(); });
  });
  handler('scholar:load', async () => ({ ok: true, ...await store.load() }));
  handler('scholar:report-cards',async expectedProfileId=>({ok:true,...await store.reportCards(expectedProfileId)}));
  handler('scholar:save', async (state, expectedProfileId, color) => { await store.save(state, expectedProfileId, color); return { ok: true, ...await store.load() }; });
  handler('scholar:create-profile', async details => ({ ok: true, ...await store.createProfile(details) }));
  handler('scholar:switch-profile', async id => ({ ok: true, ...await store.switchProfile(id) }));
  handler('scholar:recover', async () => { await store.recover(newState()); return { ok: true, ...await store.load() }; });
  handler('scholar:data-path', async () => ({ ok: true, path: app.getPath('userData') }));
  handler('scholar:export', async () => {
    if (fileDialogOpen) return { ok: false, error: 'Finish the current file dialog first.' };
    fileDialogOpen = true;
    try {
      const selected = await dialog.showSaveDialog(mainWindow, {
        title: 'Export Scholar Otter progress',
        defaultPath: path.join(app.getPath('documents'), 'Scholar-Otter-progress.json'),
        filters: [{ name: 'Scholar Otter progress', extensions: ['json'] }],
      });
      if (selected.canceled || !selected.filePath) return { ok: true, cancelled: true };
      return { ok: true, path: await store.exportTo(selected.filePath) };
    } finally { fileDialogOpen = false; }
  });
  handler('scholar:import', async () => {
    if (fileDialogOpen) return { ok: false, error: 'Finish the current file dialog first.' };
    fileDialogOpen = true;
    try {
      const selected = await dialog.showOpenDialog(mainWindow, {
        title: 'Import Scholar Otter progress',
        filters: [{ name: 'Scholar Otter progress', extensions: ['json'] }],
        properties: ['openFile'],
      });
      if (selected.canceled || !selected.filePaths[0]) return { ok: true, cancelled: true };
      await store.importFrom(selected.filePaths[0]);
      return { ok: true, ...await store.load() };
    } finally { fileDialogOpen = false; }
  });

  const width = smokeMode ? Number(argument('--smoke-width') ?? 1440) : 1440;
  const height = smokeMode ? Number(argument('--smoke-height') ?? 1000) : 1000;
  mainWindow = new BrowserWindow({
    title: 'Scholar Otter', width, height, minWidth: 800, minHeight: 650,
    backgroundColor: '#f6f3eb', show: false,
    icon: path.join(root, 'assets', process.platform === 'win32' ? 'app-icon.ico' : 'app-icon.png'),
    webPreferences: {
      preload: path.join(root, 'desktop', 'preload.cjs'),
      contextIsolation: true, sandbox: true, nodeIntegration: false,
      webSecurity: true, allowRunningInsecureContent: false,
      webviewTag: false, spellcheck: false,
    },
  });
  if (process.platform === 'win32') {
    mainWindow.setAppDetails({
      appId: windowsAppId,
      appIconPath: process.execPath, appIconIndex: 0,
      relaunchCommand: app.isPackaged ? `"${process.execPath}"` : `"${process.execPath}" "${root}"`,
      relaunchDisplayName: 'Scholar Otter',
    });
  }
  mainWindow.removeMenu();
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', event => event.preventDefault());
  mainWindow.webContents.on('will-frame-navigate', event => event.preventDefault());
  mainWindow.webContents.on('will-attach-webview', event => event.preventDefault());
  mainWindow.webContents.on('console-message', details => {
    if (details.level === 'error' && rendererErrors.length < 100) rendererErrors.push(details.message);
  });
  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    if (smokeMode) {
      reportSmoke({ ok: false, error: `Renderer stopped: ${details.reason}` }).finally(() => app.exit(1));
    }
  });
  await mainWindow.loadFile(entry);
  if (!smokeMode && !uiTestMode) mainWindow.show();
  if (smokeMode) await smokeCheck();
}

async function reportSmoke(report) {
  await mkdir(path.dirname(smokeReport), { recursive: true });
  await writeFile(smokeReport, JSON.stringify({ ...report, electron: process.versions.electron, remoteRequests, rendererErrors }, null, 2));
  process.stdout.write(JSON.stringify(report) + '\n');
}

async function smokeCheck() {
  // Wait for the renderer's asynchronous disk load and first meaningful render.
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    ready = await mainWindow.webContents.executeJavaScript("Boolean(window.scholar && (document.documentElement.dataset.ready === 'true' || (!document.querySelector('.boot-message') && document.querySelector('#app button, #app input'))))");
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  const page = await mainWindow.webContents.executeJavaScript(`({
    title: document.title,
    text: document.body.innerText.slice(0, 5000),
    api: Object.keys(window.scholar || {}),
    nodeUnavailable: typeof require === 'undefined' && typeof process === 'undefined',
    width: innerWidth, height: innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
  })`);
  const startupErrors = [...rendererErrors];
  const networkProbeBlocked = await mainWindow.webContents.executeJavaScript("fetch('https://scholar-otter-offline-check.invalid/').then(() => false, () => true)");
  await mkdir(path.dirname(smokeScreenshot), { recursive: true });
  const shot = await mainWindow.webContents.capturePage();
  await writeFile(smokeScreenshot, shot.toPNG());
  const expectedMethods = ['load', 'save', 'createProfile', 'switchProfile', 'reportCards', 'exportProgress', 'importProgress', 'recover', 'dataPath'];
  const ok = ready && page.title === 'Scholar Otter' && page.text.includes('Scholar Otter') && page.nodeUnavailable
    && expectedMethods.every(method => page.api.includes(method)) && networkProbeBlocked && startupErrors.length === 0;
  await reportSmoke({ ok, ready, ...page, networkProbeBlocked, startupErrors, screenshot: smokeScreenshot });
  app.exit(ok ? 0 : 1);
}

app.on('window-all-closed', () => app.quit());
