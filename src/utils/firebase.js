import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyBaPYwZ7QbdgYjFDlUJzPyMizhM9ppcIWw',
  authDomain: 'find--my--items.firebaseapp.com',
  projectId: 'find--my--items',
  storageBucket: 'find--my--items.firebasestorage.app',
  messagingSenderId: '615706338756',
  appId: '1:615706338756:web:779c6085c35c1671113091',
  measurementId: 'G-PTLZGXP6TJ',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { app, auth };
