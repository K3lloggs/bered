# Bered Repairs — Owner Dashboard

A private admin dashboard for the shop owner to manage incoming repair requests.
Separate from the customer app, but reads/writes the **same Firebase project**
(`bered-25245`). The customer app submits orders → they appear here in real time.

## What the owner can do

- See every repair as it comes in (live, no refresh)
- Filter by status and search by reference / name / phone
- View full details: customer contact, item, repair needed, and photos
- One-tap **Call / Text / Email** the customer
- Advance status through the lifecycle (New → Reviewed → … → Picked Up, or Cancel)
- Send an estimate (amount + turnaround + notes) — which marks the order *Quoted*

## Setup (one time)

```bash
cd dashboard
npm install
```

**Enable owner login** (single Firebase console step):
Firebase console → Authentication → Sign-in method → enable **Email/Password**.

Then create the owner account:

```bash
npm run seed-owner -- owner@bered.com "a-strong-password"
```

The owner now just opens the dashboard and signs in — they never touch Firebase.

## Run

```bash
npm run dev      # local dev at http://localhost:5180
npm run build    # production build → dist/
npm run preview  # preview the production build
```

## Deploy

Any static host works (Firebase Hosting, Vercel, Netlify). For Firebase Hosting,
point the hosting `public` dir at `dist` and run `npm run build` before deploy.

## Note on Firestore rules

Owner writes (status, estimate) require an authenticated user, so make sure your
rules allow `update` when `request.auth != null`. See the rules block in the repo
root setup notes.
