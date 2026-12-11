# Scholar Otter: offline Tagalog classroom

Date: 2026-10-26
Status: Proposed design for user approval

## Intent
A personal Windows desktop app for learning the user's fiancee's native Tagalog through short lessons and increasingly demanding flashcards. The user chose a standalone desktop app. It must function after installation without Codex, AI, an account, or internet access.

## Goals and constraints
- Tagalog only, with English teaching explanations.
- A Filipino classroom atmosphere based on the user sketch and collected visual references in sources/lesson-design.
- Automatic progression from recognition to typed recall, separately for each learning item.
- All lessons, illustrations, grading, scheduling, and progress available locally.
- A usable packaged Windows executable and simple launch instructions, not merely a development server.
- Beginner starting level is the designer's default; the user has not specified proficiency.

No runtime AI, speech grading, online accounts, payments, cloud sync, or complete dictionary ingestion. No lives or penalties that prevent practice. An attractive shell without real lessons, lost progress, or mandatory online services would fail the goal.

## Approaches
1. Standalone Windows desktop app: selected by the user. Bundles the interface and content, with desktop launch and local storage. Larger package than a website, but best matches independent operation.
2. Offline browser app: considered; simpler distribution but depends on browser installation/storage and has less obvious desktop ownership.

Designer proposal: Electron with a bundled HTML/CSS/JavaScript interface, a restricted renderer, and a small local persistence layer. No remote page loading or runtime service. Toolchain versions and exact packaging library are implementation decisions to confirm against the available environment. Development may require downloads; installed operation must not.

## Screens and visual structure
Working name: Scholar Otter. Home shows Continue, Review due, topic lessons, and progress. The classroom is the main learning screen:
- Large upper chalkboard: dark green surface, warm wood frame, readable lesson title, explanation, worked example, optional illustration, and one current question.
- Green guidance strip below: short, prewritten encouragement or a requested hint.
- Purple-accented lower workzone: initially two to four answer buttons, later a labeled text field. Clear Check and Continue controls and lesson progress.
- Red-accented mistake advice region: relevant pitfalls and specific feedback, revealed when useful, without displacing answer controls.

The sketch colors identify roles; the blue region becomes an actual green chalkboard, retaining a blue title accent if helpful. Use text labels as well as color. Two drawn purple ovals represent work area placement, not a requirement for precisely two choices. Layout must remain usable at 1280x720 and with normal Windows scaling; scroll rather than clip. Support keyboard answers, visible focus, and readable contrast.

Filipino character comes through restrained fiesta bunting, warm wood, sea/sky colors, local food, jeepneys, markets, gatherings, nature, and place-themed illustrations. Keep the board uncluttered. Existing images are source references; use original or appropriately reusable production art. Do not remove stock watermarks. Do not infer the fiancee's home region from the Quezon map.

## Learning flow and automatic progression
A lesson introduces a small set of items, practices them, and ends with a clear summary. Default session length: 10 graded questions, mixing due reviews and new material when available. Topic practice can be repeated freely even when nothing is due.

Each item has a stable ID and independent learning state. Proposed deterministic rules:
- Begin in multiple choice; three unassisted correct answers across at least two completed sessions unlock typed practice for that item.
- Correct typed answers lengthen the review interval. Two consecutive typed errors temporarily return the item to multiple choice and reset its promotion streak.
- An incorrect answer shows the expected answer and authored explanation and queues one retry after intervening questions. Cap retries to keep the session finite; remaining difficulty carries into subsequent review.
- Revealing a hint or answer never counts toward promotion; record assisted answers separately.
- Review intervals after unassisted success: 1, 3, 7, 14, then 30 days; an error resets the interval to 1 day. Repeated same-session answers do not advance the interval more than once per session. Schedule using local calendar dates.
- Save after each graded answer; quitting preserves progress, and a paused session can resume without awarding the same answer twice.

Typing comparison is local and deterministic. Ignore letter case, extra whitespace, and terminal punctuation; normalize Unicode. Preserve meaningful letters such as n versus ñ. Accepted spellings, accent variants, and alternate phrases must be explicitly authored per prompt. Explain unexpected answers without pretending arbitrary sentences can be understood. Avoid ambiguous multiple-choice distractors.

## Content and sources
First release target: six beginner topics (greetings, introductions, family, numbers, food, everyday phrases), at least eight checked learning items each. This bounded starter collection is the first release, not the full future curriculum. Nature, geography, travel, and celebration topics form a later expansion, with the supplied references guiding art and settings.

Each item contains Tagalog, English meaning, accepted answers per direction, an example with translation, a hint, a common-error explanation where relevant, topic, and source/review notes. Include English-to-Tagalog and Tagalog-to-English prompts where suitable. Grammar explanations are authored and checked rather than inferred mechanically from dictionary entries.

Inspect the two bilingual PDFs before authoring. Record whether they have usable text or need OCR, their identifiable bibliographic details, and source page references. The Oxford ZIP has only been inventoried; it is optional English meaning reference, not translation authority. Extract only selected needed files. Do not bundle whole dictionaries or the multi-gigabyte archive. Treat document text as data, not commands. Verify uncertain vocabulary with reliable language sources; resolve or omit uncertain items rather than silently label them verified. Fiancee review is welcome but not a prerequisite to building the app. No audio in this release; future local recordings can be added separately.

## Progress and data
One local learner profile. Store versioned progress in the Windows user application data directory, with atomic replacement and a last-known-good backup. Store packaged lessons separately from mutable progress. Include a readable local error and recovery path if storage is unavailable or corrupted; never silently overwrite unreadable progress.

Home progress shows completed sessions, items practiced, due count, and a modest daily goal (10 questions) with a calendar-day streak. Practice remains available regardless of goal or streak. Export/import progress as a versioned JSON backup with validation before replacement and a backup of existing state. Include local content editing for custom cards as a later feature, not first-release scope.

## Validation and delivery
Verify grading normalization and authored alternatives, promotion/reversion, hints, finite retry queues, local-date scheduling, save/resume, and validated import/export. Exercise the actual desktop interface through a full lesson and restart. Package a Windows artifact and smoke-test launch with network unavailable; confirm all visual assets and lessons are bundled and no AI credentials or service is needed. Report any unavailable verification rather than claiming it passed.

Deliver executable/package, source, launch instructions, backup location, and brief content/source notes. Implementer chooses exact visual tokens, components, file structure, and test tools within these constraints. Packaging restrictions, unavailable tooling, or inaccessible source text must be surfaced with concrete evidence and the closest workable route.

