// One-shot script to reset the owner's password WITHOUT changing their email.
// Uses the Firebase Admin SDK, so it sets the new password directly — no reset
// email required (handy when the owner@bered.com inbox is a temporary domain).
//
// Prereqs:
//   1. Install the Admin SDK once, from the dashboard/ folder:
//        npm install firebase-admin
//   2. Download a service-account key from the Firebase console:
//        Console → project bered-25245 → Project settings (gear) →
//        Service accounts → "Generate new private key".
//      Save it somewhere OUTSIDE the repo (it's a secret — do NOT commit it),
//      then point this script at it via an env var:
//        export GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/serviceAccountKey.json
//      (PowerShell:  $env:GOOGLE_APPLICATION_CREDENTIALS="C:\path\to\serviceAccountKey.json")
//
// Then run, from the dashboard/ folder:
//   npm run reset-owner -- owner@bered.com "the-new-password"

import { initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { readFileSync } from 'node:fs';

const [, , email, newPassword] = process.argv;

if (!email || !newPassword) {
  console.error('Usage: npm run reset-owner -- <email> <new-password>');
  process.exit(1);
}

if (newPassword.length < 6) {
  console.error('\n❌ Firebase requires passwords to be at least 6 characters.\n');
  process.exit(1);
}

// Prefer an explicit key path, fall back to GOOGLE_APPLICATION_CREDENTIALS default.
const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const credential = keyPath
  ? cert(JSON.parse(readFileSync(keyPath, 'utf8')))
  : applicationDefault();

initializeApp({ credential, projectId: 'bered-25245' });
const auth = getAuth();

try {
  const user = await auth.getUserByEmail(email.trim());
  await auth.updateUser(user.uid, { password: newPassword });
  console.log(`\n✅ Password reset for ${user.email} (uid: ${user.uid}).`);
  console.log('   The email/login is unchanged — sign in with the new password.\n');
  process.exit(0);
} catch (err) {
  const code = err?.code ?? '';
  if (code === 'auth/user-not-found') {
    console.error(`\n❌ No account found for ${email}. Nothing to reset.\n`);
    process.exit(1);
  }
  console.error('\n❌ Failed to reset password:', err?.message ?? err, '\n');
  process.exit(1);
}
