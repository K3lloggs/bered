// One-time script to create the owner login account.
//
// Prereq (one console toggle): in the Firebase console for project bered-25245,
// go to Authentication → Sign-in method → enable "Email/Password".
//
// Then run, from the dashboard/ folder:
//   npm run seed-owner -- owner@bered.com "a-strong-password"
//
// After this, the owner just opens the dashboard URL and signs in. They never
// touch Firebase.

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDNEMTK0zutFq4UJ5YmjKyry3uAj3Hsq5A',
  authDomain: 'bered-25245.firebaseapp.com',
  projectId: 'bered-25245',
  storageBucket: 'bered-25245.firebasestorage.app',
  messagingSenderId: '106793222059',
  appId: '1:106793222059:web:ca7d6c275968da2dab9cee',
};

const [, , email, password] = process.argv;

if (!email || !password) {
  console.error('Usage: npm run seed-owner -- <email> <password>');
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

try {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  console.log(`\n✅ Owner account created: ${cred.user.email}`);
  console.log('They can now sign in at the dashboard.\n');
  process.exit(0);
} catch (err) {
  const code = err?.code ?? '';
  if (code === 'auth/email-already-in-use') {
    console.log(`\nℹ️  ${email} already exists — nothing to do.\n`);
    process.exit(0);
  }
  if (code === 'auth/operation-not-allowed') {
    console.error('\n❌ Email/Password sign-in is not enabled yet.');
    console.error('   Firebase console → Authentication → Sign-in method → enable Email/Password, then re-run.\n');
    process.exit(1);
  }
  console.error('\n❌ Failed to create owner account:', err?.message ?? err, '\n');
  process.exit(1);
}
