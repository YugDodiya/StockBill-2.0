// Simple localStorage/sessionStorage helpers.
// Shared data (branches, users, products, bills) lives in localStorage.
// Logged-in user id lives in sessionStorage so each browser tab stays on its own branch!
export const STORAGE_PREFIX = 'stockbill_mb_v1_';

export function loadSaved(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveData(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export function loadSession(key, fallback) {
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveSession(key, value) {
  try {
    if (value === null || value === undefined) {
      sessionStorage.removeItem(STORAGE_PREFIX + key);
    } else {
      sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage errors.
  }
}

// Generate a short unique string id for branches, users, and records.
export function makeId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
