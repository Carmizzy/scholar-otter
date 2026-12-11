# Scholar Otter: five local learner profiles
Date:2026-10-26. User explicitly authorized a Create new profile option on Preferences, five profiles for Standard, and confirmed group tiers will be defined later. Implement now without another approval gate; existing mathematical-layout improvements remain included.

## Behavior
One offline Standard account on this computer, up to five distinct learner profiles. Preferences lists profile names, age ranges, an active marker, Switch and Create new profile controls, and usage out of five. Profile creation requires a nonblank local nickname and age band. Switching preserves every learner's progress, daily activity, review scheduling and unfinished lesson. Restart restores the last active profile. Existing version1 single-learner saves migrate without loss. No profile deletion or invented group plans/pricing in this release.

## Storage interfaces
Keep the per-learner engine state and src/schema.js unchanged. New src/accounts.js pure helpers encapsulate account envelope and future tier policy.
Envelope: {version:2,tier:'standard',activeProfileId:null|string,profiles:[{id:string,state:Version1State}]}.
Named profile states require profile != null. Empty account has no profiles and activeProfileId:null. Max5. IDs stable/random, never derive from display names; duplicate names may be allowed, don't conflate identities. Names trimmed nonempty max40. Validate all nested states using validateState. Group tiers remain a future policy extension; UI cannot freely upgrade account tier.
Export account backups as version2 containing all profiles. Import version2 validates and replaces the entire account after UI confirmation, preserving permanent before-import snapshot. Import a legacy version1 named backup adds it as a separate new profile if capacity remains, preserving existing profiles; refuse at5. Empty legacy states without a profile migrate to empty account and must not discard meaningful data silently.
Atomic disk store, backup/corruption recovery retained. Preserve original version1 files in permanent progress.before-migration-*.json before first migration write. Legacy save load does not require renderer destructive reset.

Functions src/accounts.js: PROFILE_TIERS constant, newAccount(), validateAccount(value):bool, migrateAccount(value):Account (valid version1 or2; otherwise throw), accountState(account):Version1State, accountInfo(account):{tier:'standard',tierName:'Standard',profileLimit:5,activeProfileId,profiles:[{id,name,ageBand,completedSessions,answered}]}, addProfile(account,{name,ageBand},id?):Account, selectProfile(account,id):Account, saveProfile(account,state,expectedProfileId?):Account. All pure immutable. Generated IDs crypto.randomUUID() via web standard available Node. schema does not trust arbitrary account tier or profile limit in backups.

Store createStore.load returns existing {state,warning,recoveryRequired} PLUS account:accountInfo. save(state,expectedProfileId?) returns active State for backwards compatibility; if empty account and state has a named profile, creates first profile for onboarding. Store adds createProfile(details) and switchProfile(id), each serializes and writes account and returns load result. Expected-profile token on saves rejects stale cross-profile writes. Root renderer will always pass current ID. Native handlers scholar:create-profile and scholar:switch-profile; preload scholar.createProfile(details),switchProfile(id); save(state,expectedProfileId). Success load/save/profile calls return {ok:true,state,account,...} so UI keeps active identity synchronized. Existing profile/state IDs remain stable through import/export/restarts.

## Validation plan
Model:5 creates work,6th refuses, malicious tier/import overlimit rejected, distinct profiles retain state/active lesson, switching/restart/currentID persistence, stale save rejected. Store:legacy migration and untouched archived original, all-profile export/import, legacy import adds rather than erases, capacity failure leaves disk unchanged, corruption backup recovers all learners. Real packaged UI:create2 profiles, answer different lessons, switch both, close/reopen, verify isolation, create5 limit stops6 through IPC as well as UI. Preserve current actual user data; use isolated test directories. Build version0.2.0 in new release folder while current app can remain open.

## User refinements during implementation
- Standard5profiles now; group tier names/limits later (explicit user reply).
- Accent defaultsRiverBlue#38AFCD and per-profile color wheel, nativepicker, brightness, hex. Fixedglobalbackground sampled#A9AFB6.
- Accountprofileentries include color, accountInfo includesactiveColor. saveProfile(account,state,expectedID,color) and store/preload.save(state,id,color) preserve chosenaccent. Learner-state schema unchanged.
- Supplied graduatingotter image is new app/logoWindowsicon. LastSupper image onBibleStudy only, bundledoffline.
