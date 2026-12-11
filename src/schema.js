// This schema is shared by desktop storage and the learning engine. Unknown
// fields are rejected so imports cannot silently change the persisted contract.
const SUBJECTS = new Set(['math', 'science', 'english', 'tagalog', 'bible', 'python']);
const AGES = new Set(['preschool', 'child', 'teen', 'adult']);
const MODES = new Set(['choice', 'typed']);
const UNSAFE_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const counter = (value, max = 1_000_000_000) => Number.isSafeInteger(value) && value >= 0 && value <= max;
const text = (value, max = 4_000) => typeof value === 'string' && value.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
const identifier = value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/.test(value) && !UNSAFE_KEYS.has(value);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value));
function shape(value, fields) {
  if (!record(value)) return false;
  const keys = Object.keys(value);
  return keys.length === fields.length && fields.every(key => Object.hasOwn(value, key)) && keys.every(key => !UNSAFE_KEYS.has(key));
}
function date(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
const nullableDate = value => value === null || date(value);
function uniqueIds(value, max = 10_000) {
  return Array.isArray(value) && value.length <= max && Array.from(value).every(identifier) && new Set(value).size === value.length;
}
function summary(value) {
  return shape(value, ['subject', 'answered', 'correct', 'promoted']) && SUBJECTS.has(value.subject) &&
    counter(value.answered, 20) && value.answered > 0 && counter(value.correct, value.answered) && counter(value.promoted, 10);
}

export function validateState(state) {
  try {
    if (!shape(state, ['version', 'profile', 'items', 'active', 'daily', 'sessions', 'lastSummary']) || state.version !== 1) return false;
    if (state.profile !== null && !(shape(state.profile, ['name', 'ageBand']) && text(state.profile.name, 60) && AGES.has(state.profile.ageBand))) return false;
    if (!record(state.daily) || Object.keys(state.daily).length > 10_000 || !Object.entries(state.daily).every(([key, value]) => date(key) && counter(value))) return false;
    if (!Array.isArray(state.sessions) || state.sessions.length > 10_000) return false;
    const sessionIds = new Set();
    for (const entry of state.sessions) {
      if (!shape(entry, ['id', 'date', 'subject', 'answered', 'correct']) || !identifier(entry.id) || sessionIds.has(entry.id) || !date(entry.date) ||
        !SUBJECTS.has(entry.subject) || !counter(entry.answered, 20) || entry.answered < 1 || !counter(entry.correct, entry.answered)) return false;
      sessionIds.add(entry.id);
    }
    if (!record(state.items) || Object.keys(state.items).length > 20_000) return false;
    for (const [id, progress] of Object.entries(state.items)) {
      if (!identifier(id) || !shape(progress, ['mode', 'successStreak', 'typedErrors', 'successfulSessions', 'reviews', 'correct', 'scheduleStep', 'due', 'lastReviewed']) ||
        !MODES.has(progress.mode) || !counter(progress.reviews) || !counter(progress.correct, progress.reviews) || !counter(progress.successStreak, progress.correct) ||
        !counter(progress.typedErrors, 2) || !counter(progress.scheduleStep, 5) || !nullableDate(progress.due) || !nullableDate(progress.lastReviewed) ||
        !uniqueIds(progress.successfulSessions) || progress.successfulSessions.some(session => !sessionIds.has(session))) return false;
      if (progress.reviews === 0 && (progress.correct !== 0 || progress.lastReviewed !== null || progress.due !== null)) return false;
      if (progress.reviews > 0 && (progress.lastReviewed === null || progress.due === null)) return false;
    }
    if (state.lastSummary !== null && !summary(state.lastSummary)) return false;
    if (state.active === null) return true;
    const active = state.active;
    if (!shape(active, ['id', 'subject', 'topicId', 'queue', 'index', 'feedback', 'hintUsed', 'answered', 'correct', 'successful', 'scheduled', 'promoted']) ||
      !identifier(active.id) || sessionIds.has(active.id) || !SUBJECTS.has(active.subject) || !(active.topicId === null || identifier(active.topicId)) ||
      !Array.isArray(active.queue) || active.queue.length < 1 || active.queue.length > 20 || !counter(active.index, active.queue.length - 1) ||
      typeof active.hintUsed !== 'boolean' || !counter(active.answered, 20) || !counter(active.correct, active.answered)) return false;
    const originals = new Set(); const retries = new Set(); let retryStarted = false;
    for (const entry of active.queue) {
      if (!shape(entry, ['itemId', 'mode', 'retry']) || !identifier(entry.itemId) || !Object.hasOwn(state.items, entry.itemId) ||
        !MODES.has(entry.mode) || typeof entry.retry !== 'boolean') return false;
      if (entry.retry) {
        retryStarted = true;
        if (!originals.has(entry.itemId) || retries.has(entry.itemId)) return false;
        retries.add(entry.itemId);
      } else {
        if (retryStarted || originals.has(entry.itemId)) return false;
        originals.add(entry.itemId);
      }
    }
    if (originals.size > 10) return false;
    for (const key of ['successful', 'scheduled', 'promoted']) {
      if (!uniqueIds(active[key], 10) || active[key].some(id => !originals.has(id))) return false;
    }
    if (active.feedback !== null) {
      const feedback = active.feedback;
      if (!shape(feedback, ['correct', 'expected', 'explanation', 'assisted', 'promoted']) || typeof feedback.correct !== 'boolean' ||
        !text(feedback.expected, 1_000) || !feedback.expected.length || !text(feedback.explanation) || typeof feedback.assisted !== 'boolean' ||
        typeof feedback.promoted !== 'boolean') return false;
    }
    return active.answered === active.index + Number(active.feedback !== null);
  } catch {
    return false;
  }
}
