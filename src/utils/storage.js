const ITEMS_KEY_PREFIX = 'find_my_items_items_v3_';
const USERS_KEY = 'find_my_items_users_v2';
const SESSION_KEY = 'find_my_items_session_v2';

const LEGACY_KEYS = [
  'find_my_items_list_v1',
  'find_my_items_initialized_v1',
  'find_my_items_users_v1',
  'find_my_items_session_v1',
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

function getUserItemsKey(userEmail) {
  const normalized = String(userEmail || '').trim().toLowerCase();
  return `${ITEMS_KEY_PREFIX}${normalized}`;
}

/**
 * Load saved items belonging to the logged-in user.
 * Always starts completely empty for each new user.
 */
export function loadItems(userEmail) {
  clearLegacyStorage();
  if (!userEmail) return [];
  const parsed = safeParse(localStorage.getItem(getUserItemsKey(userEmail)), []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item) => !String(item?.id || '').startsWith('item-seed-'));
}

/**
 * Persist items for the currently logged-in user.
 */
export function saveItems(items, userEmail) {
  if (!userEmail) return;
  localStorage.setItem(getUserItemsKey(userEmail), JSON.stringify(items));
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

function getUsers() {
  const users = safeParse(localStorage.getItem(USERS_KEY), []);
  return Array.isArray(users) ? users : [];
}

function createSessionPayload(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    sessionToken: `${user.id}-${Date.now()}`,
    loggedInAt: new Date().toISOString(),
  };
}

/**
 * Validate and return the active login session if present.
 */
export function getCurrentSession() {
  const session = safeParse(localStorage.getItem(SESSION_KEY), null);
  if (!session || !session.email || !session.sessionToken) {
    return null;
  }
  const users = getUsers();
  const validUser = users.find(
    (u) => u.email.toLowerCase() === session.email.toLowerCase() && u.id === session.id
  );
  if (!validUser) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return session;
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

function formatDisplayName(email) {
  const localPart = email.split('@')[0] || 'User';
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  const match = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!match) {
    const newUser = {
      id: `user-${Date.now()}`,
      name: formatDisplayName(normalizedEmail),
      email: normalizedEmail,
      password,
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
    const session = createSessionPayload(newUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true, user: session };
  }

  if (match.password !== password) {
    return {
      ok: false,
      error: 'Incorrect password. Please try again or click Forgot Password.',
    };
  }

  const session = createSessionPayload(match);
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, user: session };
}

export function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    password,
  };

  localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
  const session = createSessionPayload(newUser);
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, user: session };
}

export function resetUserPassword(email, newPassword) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  const index = users.findIndex((u) => u.email.toLowerCase() === normalizedEmail);

  if (index === -1) {
    return { ok: false, error: 'No account found for that email address.' };
  }

  const updated = [...users];
  updated[index] = { ...updated[index], password: newPassword };
  localStorage.setItem(USERS_KEY, JSON.stringify(updated));
  return { ok: true };
}
