import { mkdir, open, readFile, stat, rename, copyFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { constants } from 'node:fs';
import { validateState } from '../src/schema.js';
import { newAccount, validateAccount, migrateAccount, accountState, accountInfo, addProfile, selectProfile, saveProfile } from '../src/accounts.js';
import {createReportCards} from '../src/report-cards.js';
import {items} from '../src/content.js';

const MAX_BYTES = 10 * 1024 * 1024;

function encode(account) {
  if (!validateAccount(account)) throw new Error('Invalid account progress data. The saved progress was not changed.');
  const text = JSON.stringify(account, null, 2) + '\n';
  if (Buffer.byteLength(text, 'utf8') > MAX_BYTES) throw new Error('Progress data is too large.');
  return text;
}

async function readProgress(file) {
  try {
    const info = await stat(file);
    if (!info.isFile() || info.size > MAX_BYTES) return { kind: 'invalid', reason: 'Progress file is too large or is not a regular file.' };
    const text = await readFile(file, 'utf8');
    try {
      const value = JSON.parse(text);
      if (!validateState(value) && !validateAccount(value)) return { kind: 'invalid', reason: 'Invalid or unsupported progress data.' };
      try {
        return { kind: 'valid', account: migrateAccount(value), legacy: value.version === 1, text };
      } catch (error) {
        return { kind: 'invalid', reason: error.message };
      }
    } catch {
      return { kind: 'invalid', reason: 'Progress file is not valid JSON.' };
    }
  } catch (error) {
    if (error.code === 'ENOENT') return { kind: 'missing' };
    throw error;
  }
}

async function writeAtomic(file, text) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  let handle;
  try {
    handle = await open(temporary, 'wx', 0o600);
    await handle.writeFile(text, 'utf8');
    await handle.sync();
    await handle.close();
    handle = null;
    await rename(temporary, file);
  } finally {
    await handle?.close().catch(() => {});
    await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
}

/** Single-process, serialized, atomic progress storage. Invalid originals are retained. */
export function createStore(directory) {
  const root = path.resolve(directory);
  const primary = path.join(root, 'progress.json');
  const backup = path.join(root, 'progress.backup.json');
  let initialized = false;
  let currentText = null;
  let currentAccount = newAccount();
  let recoveryRequired = false;
  let warning = null;
  let operations = Promise.resolve();
  const preserved = new Set();
  const migrated = new Set();

  function serial(operation) {
    const result = operations.then(operation);
    operations = result.catch(() => {});
    return result;
  }

  function result() {
    return { state: currentText ? accountState(currentAccount) : null, account: accountInfo(currentAccount), warning, recoveryRequired };
  }

  async function preserveMigration(file) {
    if (migrated.has(file)) return;
    const base = file === primary ? 'progress' : 'progress.backup';
    await copyFile(file, path.join(root, `${base}.before-migration-${Date.now()}-${randomUUID()}.json`), constants.COPYFILE_EXCL);
    migrated.add(file);
  }

  async function preserve(file) {
    if (preserved.has(file)) return;
    const base = file === primary ? 'progress' : 'progress.backup';
    await copyFile(file, path.join(root, `${base}.corrupt-${Date.now()}-${randomUUID()}.json`), constants.COPYFILE_EXCL);
    preserved.add(file);
  }

  async function loadInitial() {
    if (initialized) return;
    await mkdir(root, { recursive: true });
    const main = await readProgress(primary);
    if (main.kind === 'valid') {
      const text = main.legacy ? encode(main.account) : main.text;
      if (main.legacy) {
        await preserveMigration(primary);
        await writeAtomic(primary, text);
      }
      currentAccount = main.account;
      currentText = text;
      initialized = true;
      return;
    }
    const previous = await readProgress(backup);
    if (main.kind === 'missing' && previous.kind === 'missing') {
      initialized = true;
      return;
    }
    if (main.kind === 'invalid') await preserve(primary);
    if (previous.kind === 'valid') {
      const text = previous.legacy ? encode(previous.account) : previous.text;
      if (previous.legacy) await preserveMigration(backup);
      await writeAtomic(primary, text);
      currentAccount = previous.account;
      currentText = text;
      warning = 'The latest progress file could not be read. Your last valid backup was restored; a copy of the original file was preserved.';
    } else {
      if (previous.kind === 'invalid') await preserve(backup);
      recoveryRequired = true;
      warning = 'Your progress could not be read. The original files were preserved. Import a valid backup or explicitly choose Start fresh to recover. Automatic saving is paused.';
    }
    initialized = true;
  }

  async function commit(text, { allowRecovery = false } = {}) {
    await loadInitial();
    if (recoveryRequired && !allowRecovery) throw new Error('Saving is paused to protect unreadable progress. Import a backup or choose Start fresh to recover.');
    const previous = await readProgress(backup);
    if (previous.kind === 'valid' && previous.legacy) await preserveMigration(backup);
    // Never rotate a corrupt original into the last valid backup.
    await writeAtomic(backup, currentText ?? text);
    await writeAtomic(primary, text);
    currentText = text;
    currentAccount = JSON.parse(text);
    recoveryRequired = false;
    warning = null;
  }

  return {
    load: () => serial(async () => { await loadInitial(); return result(); }),
    reportCards: expectedProfileId => serial(async()=>{
      await loadInitial();
      if(recoveryRequired)throw new Error('Restore readable progress before opening report cards.');
      if(expectedProfileId!==currentAccount.activeProfileId)throw new Error('The active profile changed. Reopen report cards from the owner profile.');
      return createReportCards(currentAccount,items);
    }),
    flush: () => operations,
    save(state, expectedProfileId, color) {
      // Serialize immediately so callers cannot mutate an in-flight snapshot.
      let snapshot;
      try {
        if (!validateState(state)) throw new Error('Invalid progress data. The saved progress was not changed.');
        snapshot = structuredClone(state);
      } catch (error) { return Promise.reject(error); }
      return serial(async () => {
        await loadInitial();
        await commit(encode(saveProfile(currentAccount, snapshot, expectedProfileId, color)));
        return accountState(currentAccount);
      });
    },
    createProfile(details) {
      const snapshot = structuredClone(details);
      return serial(async () => {
        await loadInitial();
        await commit(encode(addProfile(currentAccount, snapshot)));
        return result();
      });
    },
    switchProfile(id) {
      return serial(async () => {
        await loadInitial();
        await commit(encode(selectProfile(currentAccount, id)));
        return result();
      });
    },
    exportTo(file) {
      return serial(async () => {
        await loadInitial();
        if (!currentText || recoveryRequired) throw new Error('There is no readable saved progress to export.');
        const destination = path.resolve(file);
        if (destination === primary || destination === backup) throw new Error('Choose a separate file for your exported backup.');
        await writeAtomic(destination, currentText);
        return destination;
      });
    },
    importFrom(file) {
      return serial(async () => {
        const imported = await readProgress(path.resolve(file));
        if (imported.kind !== 'valid') throw new Error(imported.reason ?? 'A valid progress file could not be found.');
        await loadInitial();
        let account = imported.account;
        if (imported.legacy && currentAccount.profiles.length) {
          if (!account.profiles.length) throw new Error('This legacy backup has no learner profile to add.');
          if (currentAccount.profiles.length >= accountInfo(currentAccount).profileLimit) throw new Error('The Standard account already has five profiles.');
          account = { ...currentAccount, activeProfileId: account.activeProfileId, profiles: [...currentAccount.profiles, ...account.profiles] };
        }
        const text = encode(account);
        if (currentText) await writeAtomic(path.join(root, `progress.before-import-${Date.now()}-${randomUUID()}.json`), currentText);
        await commit(text, { allowRecovery: true });
        return accountState(currentAccount);
      });
    },
    recover(state) {
      let text;
      try { text = encode(migrateAccount(state)); } catch (error) { return Promise.reject(error); }
      return serial(async () => { await commit(text, { allowRecovery: true }); return accountState(currentAccount); });
    },
  };
}
