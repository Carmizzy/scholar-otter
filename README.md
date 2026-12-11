# Scholar Otter

A standalone, offline Windows learning studio. The initial collection has **168 exercises in 22 lessons** across mathematics, science, Language (English and Tagalog), Bible Study, and Coding (Intro to Python).

## Open the app

Double-click **`dist/Scholar Otter 0.3.5/Scholar Otter.exe`**, or use **`Launch Scholar Otter.cmd`** in this folder. Keep the executable and its companion files together. The ZIP release can be extracted anywhere before launch.

The packaged app includes its runtime, lessons, art, and KJV text. It needs no Node.js installation, Python installation, AI service, account, subscription, or internet connection to run. This initial build is unsigned.

## Learning

Choose a local nickname and an age range (5 and under, 6–12, 13–17, or 18+). These change the examples and explanations, never which topics you can study. The shared classroom offers a chalkboard, optional hints, an answer workzone, and feedback on mistakes. Math leads with an equation such as 7 + 3 = x, with everyday context below and a separate expandable operation guide. The Filipino visual theme is specific to Tagalog.

Mathematics opens Beginner Math with Addition +, Subtraction -, Multiplication *, and Division /. The original eight equal-group exercises are split into four multiplication and four division questions. Exercise identities, earlier practice, and unfinished mixed lessons are preserved. A nine-slide manual concept guide explains the operations and common notation without recording practice or awarding progress. Choice questions use A–D labels and matching keys; Enter checks the selected answer.

Each item starts with multiple choice. Three unassisted successes in completed practice sessions move it to typed recall automatically. Repeated typing errors return it to choices. Hints support practice but do not qualify toward promotion. Incorrect items receive at most one extra attempt per session. Short lessons contain up to ten initial questions (the eight-item topic lessons normally have eight).

Review intervals are 1, 3, 7, 14, then 30 calendar days after successful practice. Errors bring an item back sooner. Questions remain available for free practice at any time. The daily goal is ten answers; the streak counts days with practice, not days with perfect answers. **Save & leave** preserves an unfinished session. Starting another lesson ends the unfinished session while retaining answers already practiced.

Python is code reading, output prediction, and foundational concepts, with case-sensitive grading. Learner code is not executed. The English starter lessons require some reading already; this release is not a full phonics or literacy-remediation course. Age adaptations and practice rules are authored defaults, not a clinical or psychological assessment.

## Bible Study and reader

**Bible reader · KJV** opens the supplied King James Version with book/chapter navigation and offline phrase search. Lessons use KJV as a comparison baseline, with NRSVue, RSV–2CE, and original Jerusalem Bible notes clearly labeled. The other three full Bible texts are not bundled. Lesson notes are original explanations with passage references, not silently substituted translations.

The priest guide is an authored teaching character. **★** marks a sourced connection to Christ. The starter Old Testament lesson includes Adam, the Passover lamb, and the rock at Horeb as figures of Christ, with Old/New Testament references and explanatory notes. Stars are curated per lesson, rather than an automatic claim to identify every prophecy or appearance throughout Scripture. Opening a star before answering counts as a hint and preserves any typed draft.

The KJV text was extracted from the user-provided PDF; see `sources/bible/INGEST-NOTES.md` for checks and source typography handling. Small-cap LORD styling is normalized to Lord by the PDF text layer; this is not a manually proofread re-typesetting. The current reader location is retained while the app is open, rather than written into learning progress.

## Progress and backups

All profiles live in **`%APPDATA%\Scholar Otter`**, separate from the app folder:

- `progress.json`: the version 2 local account containing all learner profiles, colors, answers, review schedules, and unfinished sessions.
- `progress.backup.json`: last valid saved state.
- `progress.before-import-*.json`: preserved state before importing another backup.
- `*.corrupt-*.json`: preserved copies of unreadable files, if recovery was needed.

Use **Preferences → Export progress** to save a JSON backup. Restore it with **Restore a backup** on another computer. Exports contain all profiles. Account imports are validated before replacing all profiles; a copy of the previous readable account is retained. Older single-profile backups add a new profile if space is available, and are refused at the five-profile limit. A damaged primary file can recover from its valid rolling backup. If neither file can be read, saving pauses until you explicitly restore a backup or start fresh. No data is uploaded.

Standard supports up to five local learner profiles. In Preferences, use Create new profile or Switch profile. Each learner keeps a separate age setting, accent color, review schedule, history, and unfinished lesson. Group tiers are deferred until their names and limits are defined. Existing single-learner progress migrates into the first profile, preserving the original file in a permanent before-migration backup. Close older versions before opening this update, and use the current version after migration.

## Development and verification

The app uses pinned Electron 45.0.0 and `@electron/packager` 20.3.0. Runtime renderer code is sandboxed with context isolation, narrow validated IPC, and external requests disabled. No production package dependency or remote asset is required.

```powershell
pnpm install
pnpm start
pnpm test
pnpm package
```

For desktop smoke checks: `pnpm smoke`. Developer interaction checks use Playwright: `node scripts/ui-check.mjs`; set `SCHOLAR_PLAYWRIGHT` to an installed Playwright package if needed. `SCHOLAR_OTTER_DATA_DIR` isolates test data in development or explicit test modes. Development commands may need internet to obtain build dependencies; using the packaged app does not.

Packaging refuses to overwrite an existing release folder. Move that folder aside before a new build. Production bundles exclude the original reference PDFs, dictionary archive, tests, and development artifacts. Generated executable/runtime license files remain with the release.

Design: `docs/superpowers/specs/2026-10-26-scholar-otter-design.md`. Implementation and verification: `docs/superpowers/plans/2026-10-26-scholar-otter.md`. Content provenance and review boundaries: `sources/dictionaries/CONTENT-NOTES.md`, `sources/learning-psychology/DESIGN-NOTES.md`, `sources/learning-psychology/BIBLE-NOTES.md`, and `sources/coding/PYTHON-NOTES.md`.




## Appearance

River Blue (#38AFCD) is the default profile accent, with the supplied gray background (#A9AFB6). Preferences includes a hue/saturation wheel, brightness slider, native color picker, and hex field. Save preferences to retain the accent for that learner. Foreground colors adapt for contrast. The graduating otter image is the application logo and Windows icon; the supplied Last Supper image appears in Bible Study. Assets are bundled for offline use.

Early Childhood is a planned section with a Coming later page, visible only when the active profile is set to Ages 5 and under. Its dedicated curriculum and activities will be designed later; it is excluded from practice and progress totals. Lesson boards stay dark with light chalk text regardless of a profile’s accent color.

Navigation: Coding groups Intro to Python under one subject. The KJV Bible reader opens from Bible Study and returns there through its back link. Existing Python and Bible progress keep their original learner IDs and exercise records.

Windows taskbar branding uses the stable ScholarOtter.Desktop identity and explicit executable icon/relaunch properties. This replaces the prototype taskbar identity without changing the progress directory. Native verification: scripts/check-taskbar.mjs and artifacts/windows-icons/taskbar.json.

## Owner report cards

The first profile is the local account owner. Its sidebar includes Report cards for every other profile, showing completed lessons, practice attempts and accuracy, subject progress, reviews due, last activity, and unfinished lessons. Other learners retain their own progress page. Report requests are checked against the active owner profile in desktop storage. Profiles remain freely switchable; this role does not add password or PIN protection. Reports describe practice, not school grades.

Every sidebar destination has an outline in the active profile’s chosen accent. The top breadcrumb is removed; date and offline status remain.

## PC-hosted website mirror

Use Scholar Otter Server.cmd for the local On/Off panel. The HTTP/HTTPS website shares this app’s exact UI and content; browser saving is independent of desktop saving. See server/README.md for controls, validation, and the pending Cloudflare/Namecheap sign-in steps. Public DNS/HTTPS is not configured yet. No incoming ports were opened.
