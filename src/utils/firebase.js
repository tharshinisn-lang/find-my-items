import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDVJNSXgjDDRWbd9CrjoP2BSkHVQjXEjOI',
  authDomain: 'find-my-items-65254.firebaseapp.com',
  projectId: 'find-my-items-65254',
  storageBucket: 'find-my-items-65254.firebasestorage.app',
  messagingSenderId: '412804090665',
  appId: '1:412804090665:web:9ca9d560b740b9fd43c538',
  measurementId: 'G-6NGP5KN7XR',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
