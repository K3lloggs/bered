import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Same Firebase project as the customer app (bered-25245).
const firebaseConfig = {
  apiKey: 'AIzaSyDNEMTK0zutFq4UJ5YmjKyry3uAj3Hsq5A',
  authDomain: 'bered-25245.firebaseapp.com',
  projectId: 'bered-25245',
  storageBucket: 'bered-25245.firebasestorage.app',
  messagingSenderId: '106793222059',
  appId: '1:106793222059:web:ca7d6c275968da2dab9cee',
  measurementId: 'G-NE9SFK719X',
};

const app = initializeApp(firebaseConfig);

// Browser environment, so the default transports work — no long-polling needed here.
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
