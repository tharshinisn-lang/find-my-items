import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from './firebase';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function formatDisplayName(email) {
  const localPart = String(email || '').split('@')[0] || 'User';
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function mapFirebaseUser(firebaseUser) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    name: firebaseUser.displayName || formatDisplayName(firebaseUser.email),
  };
}

function getFriendlyAuthError(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials or Sign Up first.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please log in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Console yet (Authentication → Sign-in method).';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing login.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/cancelled-popup-request':
      return 'Previous sign-in request was cancelled. Please try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In in Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    default:
      return 'Authentication failed. Please check your credentials and try again.';
  }
}

/**
 * Subscribe to Firebase Authentication state changes.
 */
export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, (firebaseUser) => {
    callback(mapFirebaseUser(firebaseUser));
  });
}

/**
 * Verify email and password against Firebase Authentication.
 */
export async function loginWithFirebase(email, password) {
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { ok: true, user: mapFirebaseUser(credential.user) };
  } catch (error) {
    return { ok: false, error: getFriendlyAuthError(error.code) };
  }
}

/**
 * Register a new user with Email/Password in Firebase Authentication.
 */
export async function signupWithFirebase({ name, email, password }) {
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    if (name.trim()) {
      await updateProfile(credential.user, { displayName: name.trim() });
    }
    return { ok: true, user: mapFirebaseUser(credential.user) };
  } catch (error) {
    return { ok: false, error: getFriendlyAuthError(error.code) };
  }
}

/**
 * Authenticate a user via Google Sign-In popup.
 */
export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { ok: true, user: mapFirebaseUser(result.user) };
  } catch (error) {
    return { ok: false, error: getFriendlyAuthError(error.code) };
  }
}

/**
 * Send a Firebase password reset email.
 */
export async function sendFirebasePasswordReset(email) {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return { ok: true };
  } catch (error) {
    return { ok: false, error: getFriendlyAuthError(error.code) };
  }
}

/**
 * Sign out the currently authenticated user from Firebase.
 */
export async function logoutFromFirebase() {
  await signOut(auth);
}
