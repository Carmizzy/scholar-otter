# Profile navigation and owner reports

User directions: outline sidebar destinations in the learner’s accent; show Early Childhood only for ages five and under; make the progress destination a report-card view for the account owner; remove the top breadcrumb. User explicitly selected the first existing profile as owner.

Implementation: a preschool age band is accepted in onboarding, Preferences, creation, imports and saved learner validation. Existing age values remain intact. Preschool uses authored preschool text if present, otherwise existing child examples. Only preschool profiles see Early Childhood on the sidebar and home; its placeholder has no lessons or practice totals. Other subjects remain open by age, as previously requested.

The first profile is the owner, without a storage schema or profile-ID change. Owner sidebar opens Report cards; other learners retain Your progress. Owner report cards exclude the owner and aggregate each other learner’s real saved state by subject (English/Tagalog as Language and Python as Coding). Include reviewed items, strengthened items, due reviews, completed sessions, answer attempts, accuracy, last practice, and unfinished lessons. Zero practice shows an em dash for accuracy. The owner can still open personal progress.

A dedicated, trusted IPC request loads reports through the store’s serial queue. It checks the expected active profile ID and owner role, rejects non-owner/stale requests and unreadable stores, and returns aggregates without raw learner states. Reports never switch profiles or write practice. UI discards stale responses when navigation/profile changes. Owner role is disclosed as local and freely switchable; no PIN or authentication was requested.

Sidebar borders use the exact profile accent; existing readable text and selected fills remain. The breadcrumb is removed globally, while date/offline status remains right-aligned. Fixed dark classroom boards are unchanged.

Validation: 78 Node tests passed, including preschool validation, child-example fallback, report aggregation/no mutation, exclusion of owner, empty reports, persisted report reads, and denied non-owner/stale requests. Packaged profile checks passed for all four other learners, true saved science practice, role checks via IPC, empty owner state, exact colored borders, preschool visibility, no breadcrumb, persistence/restart, five-profile enforcement, artwork, and dark boards. Full lesson checks run separately in artifacts/ui-check. Release 0.3.0.
