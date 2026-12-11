import { newState } from './engine.js';
import { validateState } from './schema.js';

// Extend this policy only when additional account tiers have been defined.
export const PROFILE_TIERS = Object.freeze({
  standard: Object.freeze({ name: 'Standard', profileLimit: 5 }),
});

const DEFAULT_COLOR = '#38AFCD';
const UNSAFE_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const AGES = new Set(['preschool', 'child', 'teen', 'adult']);
const copy = value => JSON.parse(JSON.stringify(value));
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));
const identifier = value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/.test(value) && !UNSAFE_KEYS.has(value);
const validColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
const validName = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max &&
  !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);

function shape(value, fields) {
  if (!record(value)) return false;
  const keys = Object.keys(value);
  return keys.length === fields.length && fields.every(key => Object.hasOwn(value, key)) &&
    keys.every(key => !UNSAFE_KEYS.has(key));
}

function assertAccount(account) {
  if (!validateAccount(account)) throw new TypeError('This account contains invalid profile data.');
}

function colorValue(color) {
  if (!validColor(color)) throw new TypeError('Choose an accent color in #RRGGBB format.');
  return color.toUpperCase();
}

function profileDetails(details) {
  if (!record(details)) throw new TypeError('A profile name and age band are required.');
  const fields = Object.hasOwn(details, 'color') ? ['name', 'ageBand', 'color'] : ['name', 'ageBand'];
  if (!shape(details, fields) || !validName(typeof details.name === 'string' ? details.name.trim() : details.name, 40) || !AGES.has(details.ageBand)) {
    throw new TypeError('A profile needs a name of 1–40 characters and a supported age band.');
  }
  return { name: details.name.trim(), ageBand: details.ageBand,
    color: Object.hasOwn(details, 'color') ? colorValue(details.color) : DEFAULT_COLOR };
}

function hasProgress(state) {
  return Object.keys(state.items).length > 0 || Object.keys(state.daily).length > 0 ||
    state.sessions.length > 0 || state.active !== null || state.lastSummary !== null;
}

export function newAccount() {
  return { version: 2, tier: 'standard', activeProfileId: null, profiles: [] };
}

export function validateAccount(value) {
  try {
    if (!shape(value, ['version', 'tier', 'activeProfileId', 'profiles']) || value.version !== 2 ||
      !Object.hasOwn(PROFILE_TIERS, value.tier) || !Array.isArray(value.profiles) ||
      value.profiles.length > PROFILE_TIERS[value.tier].profileLimit) return false;
    const ids = new Set();
    for (const entry of value.profiles) {
      if (!shape(entry, ['id', 'state', 'color']) || !identifier(entry.id) || ids.has(entry.id) || !validColor(entry.color) ||
        !validateState(entry.state) || entry.state.profile === null || !validName(entry.state.profile.name, 60)) return false;
      ids.add(entry.id);
    }
    return value.profiles.length === 0 ? value.activeProfileId === null : ids.has(value.activeProfileId);
  } catch {
    return false;
  }
}

export function migrateAccount(value) {
  if (validateAccount(value)) return copy(value);
  if (!validateState(value)) throw new TypeError('This backup contains invalid account or learner data.');
  if (value.profile === null) {
    if (hasProgress(value)) throw new TypeError('Unnamed learner progress cannot be discarded. Restore its profile before migration.');
    return newAccount();
  }
  const state = copy(value);
  // Earlier releases allowed an optional nickname. Give those learners a local
  // label while retaining every item, activity record and unfinished answer.
  if (!state.profile.name.trim()) state.profile.name = 'Learner';
  const id = globalThis.crypto.randomUUID();
  return { ...newAccount(), activeProfileId: id, profiles: [{ id, state, color: DEFAULT_COLOR }] };
}

export function accountState(account) {
  assertAccount(account);
  const active = account.profiles.find(entry => entry.id === account.activeProfileId);
  return active ? copy(active.state) : newState();
}

export function accountInfo(account) {
  assertAccount(account);
  const policy = PROFILE_TIERS[account.tier];
  return {
    tier: account.tier, tierName: policy.name, profileLimit: policy.profileLimit,
    activeProfileId: account.activeProfileId,
    activeColor: account.profiles.find(entry => entry.id === account.activeProfileId)?.color ?? DEFAULT_COLOR,
    profiles: account.profiles.map(({ id, state, color }) => ({
      id, name: state.profile.name, ageBand: state.profile.ageBand, color,
      completedSessions: state.sessions.length,
      answered: Object.values(state.daily).reduce((total, count) => total + count, 0),
    })),
  };
}

export function addProfile(account, details, id = globalThis.crypto.randomUUID()) {
  assertAccount(account);
  if (account.profiles.length >= PROFILE_TIERS[account.tier].profileLimit) {
    throw new RangeError('This Standard account has reached its limit of 5 profiles.');
  }
  const profile = profileDetails(details);
  if (!identifier(id) || account.profiles.some(entry => entry.id === id)) throw new TypeError('Choose a unique, valid profile ID.');
  const state = newState();
  state.profile = { name: profile.name, ageBand: profile.ageBand };
  const next = copy(account);
  next.profiles.push({ id, state, color: profile.color });
  next.activeProfileId = id;
  return next;
}

export function selectProfile(account, id) {
  assertAccount(account);
  if (!account.profiles.some(entry => entry.id === id)) throw new TypeError('This learner profile does not exist.');
  return { ...copy(account), activeProfileId: id };
}

export function saveProfile(account, state, expectedProfileId, color) {
  assertAccount(account);
  if (expectedProfileId !== undefined && expectedProfileId !== account.activeProfileId) {
    throw new Error('The active profile changed. This stale save was rejected.');
  }
  if (!validateState(state)) throw new TypeError('This learner state contains invalid profile data.');
  const nextColor = color === undefined ? undefined : colorValue(color);
  if (state.profile === null) {
    if (account.profiles.length > 0 || hasProgress(state)) throw new TypeError('Learner progress requires a named profile.');
    return copy(account);
  }
  const active = account.profiles.find(entry => entry.id === account.activeProfileId);
  // A migrated legacy name can be longer than the new-profile limit. Preserve
  // that existing name until the learner chooses to change it.
  const preservedName = active && state.profile.name === active.state.profile.name;
  if (!validName(preservedName ? state.profile.name : state.profile.name.trim(), preservedName ? 60 : 40)) {
    throw new TypeError('A profile needs a name of 1–40 characters.');
  }
  const nextState = copy(state);
  if (!preservedName) nextState.profile.name = state.profile.name.trim();
  if (!active) {
    const next = addProfile(account, { ...nextState.profile, color: nextColor ?? DEFAULT_COLOR });
    next.profiles[0].state = nextState;
    return next;
  }
  const next = copy(account);
  const entry = next.profiles.find(candidate => candidate.id === account.activeProfileId);
  entry.state = nextState;
  if (nextColor !== undefined) entry.color = nextColor;
  return next;
}
