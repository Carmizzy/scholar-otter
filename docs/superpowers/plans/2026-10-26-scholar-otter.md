# Scholar Otter Implementation Plan
> For agentic workers: use execution skills to implement the tasks and retain verification evidence.
**Goal:** Deliver a real independent Windows learning app with 4 subjects and age-aware content.
**Architecture:** Local HTML/CSS/ES modules in a sandboxed Electron desktop. Pure learning state machine separated from authored content and desktop disk storage.
**Tech Stack:** JavaScript, Electron, Node test runner, local SVG/CSS art.
**Spec:** docs/superpowers/specs/2026-10-26-scholar-otter-design.md

## Global constraints
No AI or internet during installed use. Preserve source reference files. Respectful shared design, Filipino theme only in Tagalog. No external side effects or publication. This is a fresh folder with no git repository or existing code, so implement directly here; no branch/worktree is needed.

## Interfaces
- src/content.js exports subjects (id,title,subtitle,color,icon), topics (id,subject,title,description), items.
- Item: {id,subject,topicId,prompt,answer,accepted:string[],choices:string[],hint,explanation,example,byAge:{child:{prompt?,hint?,explanation?,example?},teen:{...},adult:{...}},sourceNote}. Choices contain correct answer once. question strings in English; learning targets may be Tagalog.
- src/engine.js exports newState(), startSession(state,items,{subject,topicId,date}), submitAnswer(state,items,answer,{date}), advanceSession(state,{date}), useHint(state), itemView(item,ageBand), stats(state,items,date), localDate(date?), normalizeAnswer(text). All reducers return fresh JSON-safe state. submitAnswer has no side effects if feedback exists. Renderer persists each resulting state.
- State: {version:1,profile:null|{name,ageBand:'child'|'teen'|'adult'},items:{[id]:{...}},active:null|{id,subject,topicId,queue:[{itemId,mode:'choice'|'typed',retry:boolean}],index,feedback:null|{correct,expected,explanation,assisted,promoted},hintUsed,answered,correct},daily:{[YYYY-MM-DD]:number},sessions:[],lastSummary:null|{subject,answered,correct,promoted}}. Engine may add validated internal fields. Completed session records have id,date,subject,answered,correct.
- src/schema.js exports validateState(state): boolean (strict structural/bounds validation); desktop imports this. Invalid input must never replace saved data.
- desktop/store.js exports createStore(directory) -> {load(),save(state),exportTo(path),importFrom(path)} async APIs. load() -> {state:null|State,warning:null|string}. desktop/preload.cjs exposes window.scholar.{load(),save(state),exportProgress(),importProgress(),dataPath()} structured serializable results. IPC wrapper errors return {ok:false,error}; successes {ok:true,state?,warning?,path?}. Desktop main ESM.

## Review focus
Corrupt progress preserves original and warns; malicious JSON rejected; partial sessions persist without double awards; time zones use local dates; age choice changes context without wiping skill.

### Task 1: Learning engine and schema
Files: src/engine.js, src/schema.js, tests/engine.test.js.
- [ ] Write and run failing tests for promotion across completed sessions, assisted answers, reversion, finite retries, normalization, local dates, duplicate submit, summary, schema rejection.
- [ ] Implement interface above; run node --test tests/engine.test.js.

### Task 2: Checked content
Files: src/content.js, tests/content.test.js, sources/learning-psychology/DESIGN-NOTES.md, sources/dictionaries/CONTENT-NOTES.md.
- [ ] Inspect bilingual dictionaries; extract source locations. Author 120 concise original items and age adaptations. Record uncertain omissions.
- [ ] Validate unique IDs, topic ownership, all answer options, accepted answers, age variations and coverage.

### Task 3: Desktop storage and package
Files: desktop/store.js, desktop/main.js, desktop/preload.cjs, tests/store.test.js, package.json, scripts/package.mjs.
- [ ] Test fresh/restart/corrupt/import/atomic storage in temporary directories; implement and rerun.
- [ ] Configure Electron sandbox, deny navigation/network/popups, restricted IPC sender. Install pinned runtime/build dependencies, package portable app to dist/Scholar Otter.

### Task 4: Working interface and assets
Files: index.html, src/app.js, src/styles.css, assets/otter.svg, assets/app-icon.png, README.md.
- [ ] Implement profile, home, lesson lists, classroom, results, settings, import/export and recovery message using shared interfaces.
- [ ] Check actual UI onboarding, age changes, all subjects, hints, wrong/correct, typed practice, completed lesson, restart, offline assets and small window layout.

### Task 5: Review and delivery
- [ ] Run all tests, inspect packaged app, fresh independent review, fix consequential findings, capture screenshot and write verification notes.
- [ ] Deliver standalone executable and guide; no unverified claims.

## Execution ledger
- User command authorized build; no additional plan approval stop needed.
- Task1 engine/schema: complete, tests pass; expanded six subjects and strict Python grading; abandoned-session promotion regression fixed.
- Task2 content: original120 complete; new24 Python+24 Bible added to user scope during execution, in progress.
- Task3 desktop: complete pending packaged verification; corrupt recovery, atomic saves, permanent pre-import snapshots, hidden UI-test mode implemented.
- Task4 UI: six-subject shell, all classroom zones, profile, home, progress, settings and backups implemented; desktop verification in progress.
- Ruling: third successful completed practice session unlocks typed recall; abandoned practice cannot contribute promotion successes. Saved practice and due dates remain valid.
- Ruling: original stock reference images guide design; all production art authored locally as SVG, avoiding runtime image downloads.

## Final scope and verification
The shipped home groups English and Tagalog under Language, for five top-level subjects. Bible Study uses KJV as comparison baseline with version-labeled NRSVue, RSV-2CE, and original Jerusalem Bible notes. Full offline KJV reader parsed from supplied PDF:66books1189chapters31102verses; book/chapter navigation and phrase search. Christ type markers in authored OT lessons link to interpretive notes; hints preserve typed drafts.

Verification:48/48 Node tests passed. Full actual Electron interactions passed on development app and packaged Windows executable: onboarding, grouped Language, all6 learning courses, wrong/correct/hint/retry, promotion to typing, real restart, age change without skill loss,13 completed sessions, translation labels, star draft regression, KJV John3:16/search/cross-book navigation,1280x720 layout, blocked external request, isolated renderer, cancel backup dialogs. Independent reviews fixed dropped typed draft and extended annotated note prose. Packaged smoke report ok:true; no startup errors; external request deliberately blocked. App resources5.26MB ASAR exclude source dictionaries/PDFs; runtime is bundled alongside executable.

Ruling: the initial JSON reader import failed because JSON module requests obey connect-src as well as script-src. Allow local self connections while desktop session whitelist continues to reject all remote requests. Retested actual packaged reader successfully. There is no network service dependency.

Remaining product boundaries: starter curriculum, one local learner, no audio, no arbitrary code execution; reader typography normalized from PDF and not entirely human-proofread; other3translations have checked notes rather than full bundled texts. Details in README and source notes.

## 0.1.2 refinement
Math questions now lead with their current equation using x (for example,7 + 3 = x), with the age-aware word problem below as everyday context. Worked explanations are in a separate expandable operation guide (addition,subtraction,equal groups). Profile creation is explicitly named; returning learners keep their existing profile. No progress schema change or reset.
Verification:48 Node tests pass; actual packaged 0.1.2 test creates named profile, answers question, closes process, reopens, verifies byte-equivalent saved state and resumes without duplicate award. Equation-first and separate worked explanation verified in actual UI; screenshot artifacts/math-profile-check/math-layout.png. New release folder dist/Scholar Otter 0.1.2 preserves currently open0.1.0; launcher updated.
