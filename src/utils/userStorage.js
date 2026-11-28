import { createEmptyState } from '../data/demoData.js';

export const ACTIVE_SESSION_KEY = 'moneymate_active_session';
export const LEGACY_SHARED_KEY = 'money_mate_budget_mate_v1';

/**
 * Generate a deterministic, normalized localStorage key scoped to Student Name + Room Number.
 */
export function getUserStorageKey(name, roomNumber) {
  const cleanName = String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  const cleanRoom = String(roomNumber || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  return `moneymate_user_${cleanName}_${cleanRoom}`;
}

/**
 * Load only the currently active user's scoped state from localStorage.
 * If no active session exists, return a completely blank, unauthenticated state.
 */
export function loadActiveSessionState(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) {
    return createEmptyState(null, 300);
  }

  try {
    // Ensure legacy global shared key never leaks records between users
    storage.removeItem(LEGACY_SHARED_KEY);

    const activeUserKey = storage.getItem(ACTIVE_SESSION_KEY);
    if (!activeUserKey) {
      return createEmptyState(null, 300);
    }

    const rawUserRecord = storage.getItem(activeUserKey);
    if (!rawUserRecord) {
      storage.removeItem(ACTIVE_SESSION_KEY);
      return createEmptyState(null, 300);
    }

    const parsed = JSON.parse(rawUserRecord);
    if (!parsed || typeof parsed !== 'object' || !parsed.userProfile?.name) {
      storage.removeItem(ACTIVE_SESSION_KEY);
      return createEmptyState(null, 300);
    }

    const base = createEmptyState(parsed.userProfile, parsed.dailyLimit || 300);
    return {
      ...base,
      ...parsed,
      schemaVersion: 3,
      activeUserKey,
      isAuthenticated: true,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      splits: Array.isArray(parsed.splits) ? parsed.splits : [],
      settlements: Array.isArray(parsed.settlements) ? parsed.settlements : [],
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
      groups:
        Array.isArray(parsed.groups) && parsed.groups.length > 0
          ? parsed.groups
          : base.groups,
    };
  } catch {
    return createEmptyState(null, 300);
  }
}

/**
 * Log in or register a student under their unique scoped key.
 * - Returning user: loads exclusively their saved personal records & settings.
 * - New user: initializes a completely blank slate (₹0 spent, empty logs & splits).
 */
export function loginOrCreateUserState(
  { name, roomNumber, dailyLimit },
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  const cleanName = String(name || '').trim();
  const cleanRoom = String(roomNumber || '').trim();
  const cleanLimit = Math.max(1, Math.round(Number(dailyLimit) || 300));
  const userKey = getUserStorageKey(cleanName, cleanRoom);

  let existingRecord = null;
  if (storage) {
    try {
      const raw = storage.getItem(userKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          existingRecord = parsed;
        }
      }
    } catch {
      existingRecord = null;
    }
  }

  const blankBase = createEmptyState({ name: cleanName, roomNumber: cleanRoom }, cleanLimit);
  let nextState;
  let isReturningUser = false;

  if (existingRecord) {
    isReturningUser = true;
    const existingGroups =
      Array.isArray(existingRecord.groups) && existingRecord.groups.length > 0
        ? existingRecord.groups.map((g, idx) =>
            g.id === 'grp-room-primary' || idx === 0
              ? { ...g, name: cleanRoom }
              : g
          )
        : blankBase.groups;

    nextState = {
      ...blankBase,
      ...existingRecord,
      schemaVersion: 3,
      activeUserKey: userKey,
      isAuthenticated: true,
      userProfile: { name: cleanName, roomNumber: cleanRoom },
      dailyLimit: cleanLimit,
      groups: existingGroups,
      activeGroupId: existingGroups[0]?.id || 'grp-room-primary',
      expenses: Array.isArray(existingRecord.expenses) ? existingRecord.expenses : [],
      splits: Array.isArray(existingRecord.splits) ? existingRecord.splits : [],
      settlements: Array.isArray(existingRecord.settlements)
        ? existingRecord.settlements
        : [],
      alerts: Array.isArray(existingRecord.alerts) ? existingRecord.alerts : [],
    };
  } else {
    nextState = {
      ...blankBase,
      activeUserKey: userKey,
      isAuthenticated: true,
      userProfile: { name: cleanName, roomNumber: cleanRoom },
      dailyLimit: cleanLimit,
    };
  }

  if (storage) {
    try {
      storage.setItem(userKey, JSON.stringify(nextState));
      storage.setItem(ACTIVE_SESSION_KEY, userKey);
    } catch {
      // Ignore storage quota errors
    }
  }

  return { state: nextState, isReturningUser };
}

/**
 * Persist only an authenticated user's state under their own scoped storage key.
 */
export function saveUserState(
  state,
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  if (!storage || !state?.isAuthenticated || !state?.activeUserKey) return;
  try {
    storage.setItem(state.activeUserKey, JSON.stringify(state));
    storage.setItem(ACTIVE_SESSION_KEY, state.activeUserKey);
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Clear the active session pointer and return a completely blank unauthenticated state.
 */
export function clearActiveSession(
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  if (storage) {
    try {
      storage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return createEmptyState(null, 300);
}
