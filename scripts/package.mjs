import { packager } from '@electron/packager';
import { access, mkdir, writeFile, readFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const output = path.join(root, 'dist');
const releaseFolder = process.argv[2] ?? 'Scholar Otter';
if (path.basename(releaseFolder) !== releaseFolder || !/^Scholar Otter(?: [0-9.]+)?$/.test(releaseFolder)) {
  throw new Error('Use Scholar Otter or Scholar Otter followed by a version number as the release folder.');
}
const destination = path.join(output, releaseFolder);
await mkdir(output, { recursive: true });

// Refuse to overwrite a running/previous build: each completed release remains reviewable.
try {
  await access(destination);
  throw new Error(`A build already exists at ${destination}. Move or rename it before packaging another build.`);
} catch (error) { if (error.code !== 'ENOENT') throw error; }

const icon = path.join(root, 'assets', 'app-icon.ico');
let hasIcon = true;
try { await access(icon); } catch { hasIcon = false; }
const builds = await packager({
  dir: root,
  name: 'Scholar Otter',
  executableName: 'Scholar Otter',
  appVersion: manifest.version,
  electronVersion: manifest.devDependencies.electron,
  platform: 'win32', arch: 'x64',
  out: output, overwrite: false,
  asar: true, prune: true,
  ...(hasIcon ? { icon } : {}),
  win32metadata: { CompanyName: 'Scholar Otter', FileDescription: 'Scholar Otter offline learning studio', ProductName: 'Scholar Otter' },
  // This app has no production node_modules. Keep dictionaries/reference PDFs out of the installed app.
  ignore: /^\/(?:dist|artifacts|sources|docs|tests|scripts|server|node_modules|\.git|\.codex|\.agents)(?:\/|$)|^\/(?:package-lock\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|README\.md|Scholar Otter Server\.cmd|.*\.zip)$/,
});
if (builds.length !== 1) throw new Error('Expected one Windows build.');
await rename(builds[0], destination);
await writeFile(path.join(destination, 'START HERE.txt'), [
  'Scholar Otter — offline learning studio',
  '',
  'Double-click Scholar Otter.exe to begin. Keep all files in this folder together.',
  'No internet, AI account, subscription, Node.js, or Python is needed to use this app.',
  'Progress is stored under %APPDATA%\\Scholar Otter, separately from this app folder.',
  'Use Preferences > Export progress to make a backup before moving to another computer.',
  'Standard supports five local learner profiles. Create and switch profiles in Preferences.',
  'An account backup restores all learners. Older single-profile backups add a learner if space is available.',
  'Close older app versions before opening this update; existing progress migrates safely.',
  '',
  'Version ' + manifest.version,
  'Starter curriculum. Not a full literacy, science, mathematics, or language course.',
].join('\r\n'));
console.log(`Packaged Scholar Otter: ${destination}`);
