const ITEMS_KEY_PREFIX = 'find_my_items_items_v3_';
const ACTIVITY_KEY_PREFIX = 'find_my_items_activity_v1_';

const LEGACY_KEYS = [
  'find_my_items_list_v1',
  'find_my_items_initialized_v1',
  'find_my_items_users_v1',
  'find_my_items_session_v1',
  'find_my_items_users_v2',
  'find_my_items_session_v2',
];

function clearLegacyStorage() {
  for (const key of LEGACY_KEYS) {
    localStorage.removeItem(key);
  }
}

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getScopedKey(prefix, userEmail) {
  const normalized = String(userEmail || '').trim().toLowerCase();
  return `${prefix}${normalized}`;
}

/**
 * Load saved items belonging to the logged-in user.
 * Preserves existing user data and starts empty for new users.
 */
export function loadItems(userEmail) {
  clearLegacyStorage();
  if (!userEmail) return [];
  const parsed = safeParse(
    localStorage.getItem(getScopedKey(ITEMS_KEY_PREFIX, userEmail)),
    []
  );
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item) => !String(item?.id || '').startsWith('item-seed-'));
}

/**
 * Persist items for the currently logged-in user.
 */
export function saveItems(items, userEmail) {
  if (!userEmail) return;
  localStorage.setItem(getScopedKey(ITEMS_KEY_PREFIX, userEmail), JSON.stringify(items));
}

/**
 * Look up a single saved item by ID for the logged-in user.
 */
export function getItemById(id, userEmail) {
  const items = loadItems(userEmail);
  return items.find((item) => item.id === id) || null;
}

/**
 * Permanently delete only the specified item from the logged-in user's storage.
 */
export function deleteItemById(id, userEmail) {
  if (!userEmail || !id) return;
  const items = loadItems(userEmail);
  const updated = items.filter((item) => item.id !== id);
  saveItems(updated, userEmail);
}

/**
 * Load per-user activity history entries.
 */
export function loadActivityHistory(userEmail) {
  if (!userEmail) return [];
  const parsed = safeParse(
    localStorage.getItem(getScopedKey(ACTIVITY_KEY_PREFIX, userEmail)),
    []
  );
  return Array.isArray(parsed) ? parsed : [];
}

/**
 * Record an item activity event (Added, Edited, Found, Deleted) for the logged-in user.
 */
export function logActivity(userEmail, { action, itemName, location, compartment, category }) {
  if (!userEmail || !action || !itemName) return;
  const history = loadActivityHistory(userEmail);
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    itemName,
    location: location || '',
    compartment: compartment || '',
    category: category || 'other',
    timestamp: new Date().toISOString(),
  };
  const next = [entry, ...history].slice(0, 150);
  localStorage.setItem(getScopedKey(ACTIVITY_KEY_PREFIX, userEmail), JSON.stringify(next));
}

/**
 * Clear activity history for the logged-in user.
 */
export function clearActivityHistory(userEmail) {
  if (!userEmail) return;
  localStorage.removeItem(getScopedKey(ACTIVITY_KEY_PREFIX, userEmail));
}
