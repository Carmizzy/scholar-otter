const SUBJECTS = ['math', 'science', 'english', 'tagalog', 'bible', 'python'];
const INTERVALS = [1, 3, 7, 14, 30];
const copy = value => JSON.parse(JSON.stringify(value));
const own = (object, key) => Object.hasOwn(object, key);

export function localDate(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) throw new TypeError('A valid date is required.');
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dateValue(value) {
  const result = value ?? localDate();
  if (typeof result !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(result)) throw new TypeError('Use a YYYY-MM-DD calendar date.');
  const parsed = new Date(`${result}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== result) throw new TypeError('Use a real calendar date.');
  return result;
}

// Calendar arithmetic at UTC noon avoids DST and local-midnight changes.
function plusDays(value, days) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function normalizeAnswer(value) {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase('en-US')
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').trim()
    .replace(/^[.!?,;:\s"]+|[.!?,;:\s"]+$/g, '').replace(/\s+/g, ' ');
}

export function newState() {
  return { version: 1, profile: null, items: {}, active: null, daily: {}, sessions: [], lastSummary: null };
}

function initialProgress() {
  return { mode: 'choice', successStreak: 0, typedErrors: 0, successfulSessions: [], reviews: 0,
    correct: 0, scheduleStep: 0, due: null, lastReviewed: null };
}

export function itemView(item, ageBand) {
  const override = item.byAge?.[ageBand] ?? (ageBand === 'preschool' ? item.byAge?.child : undefined);
  const result = copy(item);
  for (const key of ['prompt', 'hint', 'explanation', 'example']) {
    if (typeof override?.[key] === 'string') result[key] = override[key];
  }
  return result;
}

export function startSession(state, items, { subject, topicId = null, date } = {}) {
  const next = copy(state);
  if (next.active) return next;
  const today = dateValue(date);
  if (!SUBJECTS.includes(subject)) throw new TypeError('Choose a supported subject.');
  const candidates = items.filter(item => item.subject === subject && (!topicId || item.topicId === topicId));
  candidates.sort((left, right) => {
    const a = own(next.items, left.id) ? next.items[left.id] : initialProgress();
    const b = own(next.items, right.id) ? next.items[right.id] : initialProgress();
    const aDue = a.due !== null && a.due <= today;
    const bDue = b.due !== null && b.due <= today;
    return Number(bDue) - Number(aDue) || (aDue && bDue ? a.due.localeCompare(b.due) : 0) || a.reviews - b.reviews;
  });
  const selected = candidates.slice(0, 10);
  if (!selected.length) return next;
  for (const item of selected) if (!own(next.items, item.id)) next.items[item.id] = initialProgress();
  next.active = {
    id: `s-${today}-${next.sessions.length + 1}`, subject, topicId,
    queue: selected.map(item => ({ itemId: item.id, mode: next.items[item.id].mode, retry: false })),
    index: 0, feedback: null, hintUsed: false, answered: 0, correct: 0,
    successful: [], scheduled: [], promoted: [],
  };
  next.lastSummary = null;
  return next;
}

export function useHint(state) {
  const next = copy(state);
  if (next.active && !next.active.feedback) next.active.hintUsed = true;
  return next;
}

export function submitAnswer(state, items, answer, { date } = {}) {
  const next = copy(state);
  const active = next.active;
  if (!active || active.feedback) return next;
  const today = dateValue(date);
  const entry = active.queue[active.index];
  const item = items.find(candidate => candidate.id === entry.itemId);
  if (!item) throw new Error('This question is missing from the lesson collection.');
  const shown = itemView(item, next.profile?.ageBand);
  // Python spelling and punctuation carry meaning: True and "True" have
  // different types, and true is not Python's boolean literal.
  const normalize = item.subject === 'python'
    ? value => String(value ?? '').replace(/\r\n?/g, '\n').trim()
    : normalizeAnswer;
  const normalized = normalize(answer);
  const correct = normalized.length > 0 && [item.answer, ...(item.accepted ?? [])].some(value => normalize(value) === normalized);
  const progress = next.items[item.id];
  progress.reviews += 1;
  progress.correct += Number(correct);
  progress.lastReviewed = today;
  active.answered += 1;
  active.correct += Number(correct);
  next.daily[today] = (next.daily[today] ?? 0) + 1;

  if (correct) {
    progress.typedErrors = 0;
    if (!active.hintUsed) {
      if (!active.successful.includes(item.id)) active.successful.push(item.id);
      if (!active.scheduled.includes(item.id)) {
        progress.scheduleStep = Math.min(INTERVALS.length, progress.scheduleStep + 1);
        progress.due = plusDays(today, INTERVALS[progress.scheduleStep - 1]);
        active.scheduled.push(item.id);
      }
    } else if (progress.due === null || progress.due > plusDays(today, 1)) {
      progress.due = plusDays(today, 1);
    }
  } else {
    progress.successStreak = 0;
    progress.successfulSessions = [];
    progress.scheduleStep = 0;
    progress.due = plusDays(today, 1);
    active.successful = active.successful.filter(id => id !== item.id);
    if (entry.mode === 'typed') {
      progress.typedErrors += 1;
      if (progress.typedErrors >= 2) progress.mode = 'choice';
    }
    if (!active.queue.some(queued => queued.itemId === item.id && queued.retry)) {
      active.queue.push({ itemId: item.id, mode: progress.mode, retry: true });
    }
  }
  active.feedback = { correct, expected: item.answer, explanation: shown.explanation, assisted: active.hintUsed, promoted: false };
  return next;
}

export function advanceSession(state, { date } = {}) {
  const next = copy(state);
  const active = next.active;
  if (!active?.feedback) return next;
  const today = dateValue(date);
  if (active.index + 1 < active.queue.length) {
    active.index += 1;
    active.feedback = null;
    active.hintUsed = false;
    return next;
  }
  for (const id of active.successful) {
    const progress = next.items[id];
    if (!progress.successfulSessions.includes(active.id)) {
      progress.successfulSessions.push(active.id);
      progress.successStreak += 1;
    }
    if (progress.mode === 'choice' && progress.successStreak >= 3 && progress.successfulSessions.length >= 2) {
      progress.mode = 'typed';
      progress.typedErrors = 0;
      active.promoted.push(id);
    }
  }
  next.sessions.push({ id: active.id, date: today, subject: active.subject, answered: active.answered, correct: active.correct });
  next.lastSummary = { subject: active.subject, answered: active.answered, correct: active.correct, promoted: active.promoted.length };
  next.active = null;
  return next;
}

export function stats(state, items, date) {
  const today = dateValue(date);
  const report = { due: 0, practiced: 0, mastered: 0, completedSessions: state.sessions.length,
    today: state.daily[today] ?? 0, streak: 0,
    bySubject: Object.fromEntries(SUBJECTS.map(subject => [subject, { due: 0, practiced: 0, mastered: 0 }])) };
  for (const item of items) {
    if (!own(state.items, item.id)) continue;
    const progress = state.items[item.id];
    const counts = report.bySubject[item.subject];
    if (!counts) continue;
    for (const [key, applies] of [
      ['due', progress.reviews > 0 && progress.due !== null && progress.due <= today],
      ['practiced', progress.reviews > 0],
      ['mastered', progress.mode === 'typed' && progress.scheduleStep >= 2],
    ]) if (applies) { report[key] += 1; counts[key] += 1; }
  }
  let cursor = state.daily[today] > 0 ? today : plusDays(today, -1);
  while (state.daily[cursor] > 0) { report.streak += 1; cursor = plusDays(cursor, -1); }
  return report;
}
