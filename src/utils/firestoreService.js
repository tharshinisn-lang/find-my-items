import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

const ALLOWED_CATEGORIES = new Set([
  'keys',
  'documents',
  'books',
  'electronics',
  'accessories',
  'tools',
  'clothing',
  'medical',
  'other',
]);

const ALLOWED_ACTIONS = new Set(['Added', 'Edited', 'Found', 'Deleted']);

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function getItemsCollection(uid) {
  return collection(db, 'users', uid, 'items');
}

function getActivityCollection(uid) {
  return collection(db, 'users', uid, 'activity');
}

function normalizeImageValue(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  if (trimmed.length > 500000) {
    throw new Error('Image is too large. Please choose a smaller image file.');
  }
  const isHttp = /^https?:\/\/.+/i.test(trimmed);
  const isSafeDataUri =
    /^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp|heic|heif);base64,.+/i.test(
      trimmed
    );
  if (!isHttp && !isSafeDataUri) {
    throw new Error('Please enter a valid http(s) image URL or upload an image file.');
  }
  return trimmed;
}

function buildItemPayload(uid, itemId, itemData, createdAtOverride) {
  const name = String(itemData?.name || '').trim().slice(0, 200);
  const location = String(itemData?.location || '').trim().slice(0, 200);
  const category = ALLOWED_CATEGORIES.has(itemData?.category)
    ? itemData.category
    : 'other';

  if (!name) {
    throw new Error('Please enter an Item Name.');
  }
  if (!location) {
    throw new Error('Please enter the Storage Location.');
  }

  const nowIso = new Date().toISOString();
  return {
    id: String(itemId).slice(0, 100),
    userId: String(uid),
    name,
    category,
    location,
    description: String(itemData?.description || '').trim().slice(0, 2000),
    compartment: String(itemData?.compartment || '').trim().slice(0, 200),
    storageDate: String(itemData?.storageDate || getTodayIso()).slice(0, 40),
    notes: String(itemData?.notes || '').trim().slice(0, 2000),
    image: normalizeImageValue(itemData?.image),
    createdAt: String(createdAtOverride || itemData?.createdAt || nowIso).slice(0, 64),
    updatedAt: nowIso,
  };
}

export function getFriendlyFirestoreError(error, fallback = 'Could not sync with Cloud Firestore.') {
  const code = error?.code || '';
  if (code === 'permission-denied') {
    return 'Firestore permission denied. Please publish the security rules from firestore.rules in Firebase Console (Firestore → Rules).';
  }
  if (code === 'unauthenticated') {
    return 'Your session expired. Please sign in again.';
  }
  if (code === 'unavailable' || code === 'network-request-failed') {
    return 'Unable to reach Cloud Firestore. Please check your internet connection.';
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

/**
 * Subscribe in real time to all saved items belonging strictly to the signed-in user (uid).
 */
export function subscribeToUserItems(uid, onUpdate, onError) {
  if (!uid) {
    onUpdate([]);
    return () => {};
  }

  const q = query(getItemsCollection(uid), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        ...docSnap.data(),
        id: docSnap.id,
      }));
      onUpdate(items);
    },
    (error) => {
      if (onError) onError(getFriendlyFirestoreError(error));
    }
  );
}

/**
 * Create a new item document under users/{uid}/items.
 */
export async function createUserItem(uid, itemData) {
  if (!uid) throw new Error('You must be signed in to save items.');

  const itemRef = doc(getItemsCollection(uid));
  const payload = buildItemPayload(uid, itemRef.id, itemData);
  await setDoc(itemRef, payload);
  return payload;
}

/**
 * Update an existing item document under users/{uid}/items/{itemId}, preserving createdAt.
 */
export async function updateUserItem(uid, itemId, itemData, existingCreatedAt) {
  if (!uid || !itemId) throw new Error('Missing item details for update.');

  const itemRef = doc(db, 'users', uid, 'items', itemId);
  const payload = buildItemPayload(
    uid,
    itemId,
    itemData,
    existingCreatedAt || itemData?.createdAt
  );
  await updateDoc(itemRef, payload);
  return payload;
}

/**
 * Look up a single item belonging to the signed-in user.
 */
export async function getUserItemById(uid, itemId) {
  if (!uid || !itemId) return null;
  const snap = await getDoc(doc(db, 'users', uid, 'items', itemId));
  if (!snap.exists()) return null;
  return { ...snap.data(), id: snap.id };
}

/**
 * Permanently delete only the selected item under users/{uid}/items/{itemId}.
 */
export async function deleteUserItem(uid, itemId) {
  if (!uid || !itemId) throw new Error('Missing item ID for deletion.');
  await deleteDoc(doc(db, 'users', uid, 'items', itemId));
}

/**
 * Subscribe in real time to activity history under users/{uid}/activity.
 */
export function subscribeToUserActivity(uid, onUpdate, onError) {
  if (!uid) {
    onUpdate([]);
    return () => {};
  }

  const q = query(
    getActivityCollection(uid),
    orderBy('timestamp', 'desc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const entries = snapshot.docs.map((docSnap) => ({
        ...docSnap.data(),
        id: docSnap.id,
      }));
      onUpdate(entries);
    },
    (error) => {
      if (onError) onError(getFriendlyFirestoreError(error));
    }
  );
}

/**
 * Record an item activity event (Added, Edited, Found, Deleted) under users/{uid}/activity.
 */
export async function logUserActivity(
  uid,
  { action, itemName, location, compartment, category }
) {
  if (!uid || !ALLOWED_ACTIONS.has(action)) return null;
  const trimmedName = String(itemName || '').trim().slice(0, 200);
  if (!trimmedName) return null;

  const actRef = doc(getActivityCollection(uid));
  const payload = {
    id: actRef.id,
    userId: String(uid),
    action,
    itemName: trimmedName,
    location: String(location || '').trim().slice(0, 200),
    compartment: String(compartment || '').trim().slice(0, 200),
    category: ALLOWED_CATEGORIES.has(category) ? category : 'other',
    timestamp: new Date().toISOString(),
  };

  await setDoc(actRef, payload);
  return payload;
}

/**
 * Delete all saved activity history entries for the signed-in user in batches.
 */
export async function clearUserActivity(uid) {
  if (!uid) return;
  const snapshot = await getDocs(getActivityCollection(uid));
  if (snapshot.empty) return;

  const docs = snapshot.docs;
  for (let i = 0; i < docs.length; i += 450) {
    const batch = writeBatch(db);
    for (const docSnap of docs.slice(i, i + 450)) {
      batch.delete(docSnap.ref);
    }
    await batch.commit();
  }
}
