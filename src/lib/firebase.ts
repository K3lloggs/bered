import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyDNEMTK0zutFq4UJ5YmjKyry3uAj3Hsq5A',
  authDomain: 'bered-25245.firebaseapp.com',
  projectId: 'bered-25245',
  storageBucket: 'bered-25245.firebasestorage.app',
  messagingSenderId: '106793222059',
  appId: '1:106793222059:web:ca7d6c275968da2dab9cee',
  measurementId: 'G-NE9SFK719X',
};

// True once real credentials are filled in (they now are).
export const isFirebaseConfigured = firebaseConfig.apiKey !== 'YOUR_API_KEY';

// Reuse the existing app across Fast Refresh instead of re-initializing.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// React Native's networking doesn't play well with Firestore's default
// streaming transport — calls can hang indefinitely. Long-polling is the
// reliable transport in Expo/RN. initializeFirestore throws if it's already
// been initialized (e.g. on Fast Refresh), so fall back to getFirestore.
function createDb() {
  try {
    return initializeFirestore(app, { experimentalForceLongPolling: true });
  } catch {
    return getFirestore(app);
  }
}

export const db = createDb();
export const storage = getStorage(app);
export default app;
