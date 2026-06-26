
# CLAUDE.md — Bered Jewelry Repair App

## Project Overview

**Customer-facing** repair intake app for **Bered Jewelry Gifts & More LLC** (104 S 8th St Unit 3, Philadelphia, PA). Built with Expo/React Native for iOS, Android, and web.

Customers use the app to submit repair requests with item details and photos. Submissions go to Firestore. The shop owner manages orders from a separate admin dashboard.

---

## Architecture

```
┌─────────────────────┐         ┌──────────────┐         ┌─────────────────────┐
│   CUSTOMER APP      │         │   FIRESTORE  │         │   OWNER DASHBOARD   │
│   (Expo/RN)         │────────▶│   DATABASE   │◀────────│   (Web admin panel) │
│                     │         │              │         │                     │
│ • Intake form       │         │ • orders     │         │ • View submissions  │
│ • Photo upload      │         │ • customers  │         │ • Set estimates     │
│ • Order tracking    │         │ • photos     │         │ • Update status     │
│ • Status updates    │         │              │         │ • Contact customer  │
└─────────────────────┘         └──────────────┘         └─────────────────────┘
                                       │
                                       ▼
                              ┌──────────────────┐
                              │  CLOUD FUNCTIONS  │
                              │ • Status change   │
                              │   notifications   │
                              │ • Photo resize    │
                              └──────────────────┘
```

**This repo builds the customer app.** The admin dashboard is a separate project (React web app or Expo web export).

---

## ⚠️ CRITICAL — Dev Commands

This project targets **Expo SDK 56**, which matches the Expo Go app currently on
the App Store / Play Store. That means the normal Expo Go workflow works:

```bash
# Start the dev server, then scan the QR with Expo Go (SDK 56) on your phone:
npx expo start

# If the bundle is stale or you see weird cache errors:
npx expo start -c
```

You do NOT need a dev build or Android Studio for day-to-day work. Expo Go is fine.

**One exception — push notifications.** `expo-notifications` push tokens do not
work in Expo Go (the SDK throws on Android). The intake flow is unaffected; the
notification registration is stubbed to no-op in Expo Go (see
`src/lib/notifications.ts`). To actually test push, build a dev/standalone app
with EAS — that's a later concern, not needed for building out the intake UI.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Expo SDK 56 (Expo Go compatible) |
| Language | TypeScript, strict mode |
| Navigation | expo-router (file-based routing, root set to `./src/app`) |
| Styling | StyleSheet.create + custom theme tokens |
| Backend | Firebase (Firestore, Auth, Cloud Functions, Storage) |
| Photos | expo-image-picker → Firebase Storage |
| Notifications | expo-notifications (stubbed in Expo Go; real tokens need a dev build) |
| State | React Context + useReducer for intake form |
| Animations | react-native-reanimated v4 (worklets via react-native-worklets) |

---

## Customer Intake Flow

The customer sees 4 steps + confirmation. NO estimate step — the owner sets that after reviewing.

### Step 1: Your Info
- Full name (required)
- Phone number (required)
- Email (optional)
- Preferred contact method: Phone / Email / Text

### Step 2: Your Item
- Item type: chip select (Solitaire Ring, Halo Ring, Tennis Bracelet, Chain, Earrings, Pendant, Bangle, Watch, Other)
- Metal: chip select (Platinum, 14K Yellow/White/Rose Gold, 18K Yellow/White/Rose Gold, Sterling Silver, Mixed Metals, Other)
- Gemstones: multi-select chips (Diamond, Lab-Grown Diamond, Sapphire, Ruby, Emerald, Pearl, Moissanite, None, Other)
- Additional notes: free text

### Step 3: What Needs Repair
- If ring: current size, requested size, sizing direction (up/down)
- Visible wear: multi-select chips (Worn Prongs, Thin Shank, Cracks, Loose Stones, Old Solder Seams, Broken Clasp, Scratches, Discoloration)
- Description of issue: free text (required)

### Step 4: Photos
- Upload 1-5 photos of the piece
- Uses expo-image-picker (camera + gallery)
- Photos upload to Firebase Storage
- Thumbnail previews with remove option
- At least 1 photo encouraged but not required

### Confirmation Screen
- Summary of everything submitted
- "We'll contact you within 24 hours with an estimate"
- Order reference number
- Link to check status

---

## Order Lifecycle

```
submitted → reviewed → quoted → approved → in_progress → ready → picked_up
    │                     │         │
    │                     │         └── customer declines → cancelled
    │                     └── owner sets estimate, customer gets notified
    └── owner sees new order in dashboard
```

Status changes trigger push notifications to the customer via Cloud Functions
(delivered to real builds; Expo Go won't receive them — see Dev Commands above).

---

## Data Model

```typescript
interface RepairOrder {
  id: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  status: OrderStatus;
  referenceNumber: string;      // human-readable, e.g. "BRD-2026-0042"

  customer: {
    name: string;
    phone: string;
    email?: string;
    preferredContact: 'phone' | 'email' | 'text';
    pushToken?: string;         // expo push token for notifications
  };

  item: {
    type: string;
    metal: string;
    gemstones: string[];
    notes?: string;
  };

  service: {
    currentSize?: string;
    requestedSize?: string;
    sizingDirection?: 'up' | 'down';
    visibleWear: string[];
    description: string;        // required — what the customer says is wrong
  };

  // Set by OWNER, not customer
  estimate?: {
    amount: number;
    turnaround: string;
    repairLimits?: string;
    sentAt: Timestamp;
  };

  // Set when customer approves the estimate
  approval?: {
    approved: boolean;
    approvedAt: Timestamp;
    customerName: string;       // digital signature
  };

  photos: string[];             // Firebase Storage URLs
}

type OrderStatus =
  | 'submitted'      // customer just sent it in
  | 'reviewed'       // owner has looked at it
  | 'quoted'         // owner sent an estimate
  | 'approved'       // customer approved the estimate
  | 'in_progress'    // repair underway
  | 'ready'          // done, waiting for pickup
  | 'picked_up'      // complete
  | 'cancelled';     // customer declined or order voided
```

---

## Firebase Collections

```
/orders/{orderId}           — RepairOrder document
/orders/{orderId}/messages  — Owner ↔ Customer communication thread (stretch goal)
```

### Firebase Storage Structure

```
/repairs/{orderId}/photo_1.jpg
/repairs/{orderId}/photo_2.jpg
...
```

### Security Rules

```
- Customers can CREATE orders (no auth required for MVP — phone number is the identifier)
- Customers can READ their own order by referenceNumber + phone combo
- Customers can UPDATE only the approval field on their own order
- Only authenticated owner can update status, estimate, and all other fields
- Photo uploads allowed on order creation only
```

---

## Project Structure

```
bered-repair/
├── src/
│   ├── app/                        # expo-router root (set via package.json → expo.router.root)
│   │   ├── _layout.tsx             # Root layout (theme, context providers)
│   │   ├── index.tsx               # Landing / start screen
│   │   ├── intake/
│   │   │   ├── _layout.tsx         # Intake flow layout (progress bar)
│   │   │   ├── customer.tsx        # Step 1: your info
│   │   │   ├── item.tsx            # Step 2: your item
│   │   │   ├── service.tsx         # Step 3: what needs repair
│   │   │   └── photos.tsx          # Step 4: upload photos
│   │   ├── confirmation.tsx        # Submission confirmation
│   │   └── status/
│   │       └── lookup.tsx          # Order status lookup by reference number
│   ├── components/
│   │   ├── ui/                     # Button, Input, Chip, Card, ProgressBar
│   │   ├── intake/                 # Step-specific components
│   │   └── photos/                 # PhotoPicker, PhotoThumbnail
│   ├── context/
│   │   └── RepairFormContext.tsx    # Form state across steps
│   ├── hooks/
│   │   ├── usePhotoUpload.ts       # Camera/gallery + Firebase Storage
│   │   └── useOrderStatus.ts       # Real-time Firestore listener
│   ├── lib/
│   │   ├── firebase.ts             # Firebase init
│   │   ├── orders.ts               # Firestore CRUD for orders
│   │   ├── notifications.ts        # Push registration (Expo Go safe — no-ops in Go)
│   │   ├── storage.ts              # Photo upload helpers
│   │   └── validators.ts           # Form validation
│   ├── theme/
│   │   ├── tokens.ts               # Colors, spacing, typography
│   │   └── styles.ts               # Shared StyleSheet factories
│   └── types/
│       └── repair.ts               # All TypeScript types
├── assets/
├── app.json
├── tsconfig.json
├── CLAUDE.md
└── package.json
```

> **Router root note:** the default Expo template puts routes in `/app`. This
> project uses `/src/app`, so `package.json` sets `expo.router.root` to
> `./src/app`. If routes 404, that setting is the first thing to check.

---

## Design System

Dark-mode-first. Swiss minimal. Gold accents. Customer-friendly — not jeweler jargon.

### Colors

```typescript
export const colors = {
  bg: '#0C0B0F',
  surface: 'rgba(255,255,255,0.04)',
  glass: 'rgba(255,255,255,0.06)',
  glassBorder: 'rgba(255,255,255,0.08)',
  gold: '#C9A96E',
  goldLight: '#E2C992',
  goldDim: 'rgba(201,169,110,0.15)',
  goldGlow: 'rgba(201,169,110,0.25)',
  text: '#F0EDE6',
  textDim: 'rgba(240,237,230,0.5)',
  textMid: 'rgba(240,237,230,0.7)',
  danger: '#E85D5D',
  success: '#6BCB77',
} as const;
```

### Typography

- Display: Cormorant Garamond (brand header, section titles only)
- Body: Inter (everything else)
- Labels: 10-11px, uppercase, wide letter-spacing, Inter Semibold

### UX Guidelines for Customer-Facing

- Use plain language, not jeweler jargon ("What needs repair?" not "Service Details")
- Chip selectors for everything categorical — tapping is faster than typing
- Photo upload should feel effortless — big tap target, camera icon, gallery option
- Progress indicator so customer knows how many steps are left
- Confirmation screen must feel reassuring — "We've got it, here's your reference number"
- Haptic feedback on chip selection and submission (expo-haptics)
- Animate step transitions with Reanimated FadeInDown/FadeOutUp

---

## SDK 56 + Expo Go Gotchas

### Use `npx expo start` — Expo Go on the stores is SDK 56, which matches this project
Scan the QR with the Expo Go app from the App Store / Play Store. No dev build needed.
If the bundle is stale: `npx expo start -c`.

### expo-router root is `/src/app`, not `/app`
This project keeps app code under `/src`. `package.json` sets
`expo.router.root` → `./src/app`. If routing breaks after a dependency change,
confirm that setting survived.

### Package versions are resolved by `npx expo install`
Always add native dependencies with `npx expo install <pkg>` (not `npm install`),
so the version matches SDK 56. Run `npx expo-doctor` after adding anything.

### Reanimated v4 (requires react-native-worklets + babel plugin)
SDK 56 pairs with Reanimated v4. Install via `npx expo install react-native-reanimated`.
v4 moved the worklets transform into `react-native-worklets`, so `babel.config.js`
must list `'react-native-worklets/plugin'` (last in the plugins array). Without it,
`useAnimatedStyle`/entering animations crash at runtime.

### expo-image-picker (for photo upload)
```bash
npx expo install expo-image-picker
```
Requires `NSCameraUsageDescription` and `NSPhotoLibraryUsageDescription` in app.json plugins.

### Push notifications don't run in Expo Go
`src/lib/notifications.ts` no-ops when running inside Expo Go. Real push tokens
require a dev/standalone build (EAS). Don't waste time debugging "missing token"
in Expo Go — it's expected.

---

## Commands

```bash
# Dev — Expo Go workflow
npx expo start          # start dev server + QR
npx expo start -c       # same, clearing the cache

# Validate deps
npx expo-doctor

# When you eventually move to dev/standalone builds (for push, custom native code):
npx expo install expo-dev-client
eas build:configure
eas build --profile development --platform android

# Production build
eas build --platform ios --profile production
eas build --platform android --profile production

# OTA update (flag is required)
eas update --environment production
```

---

## Code Conventions

- Functional components, hooks only
- Named exports for components, default export for route pages
- StyleSheet.create at bottom of file
- No `any` — add `// TODO: type this` if unavoidable
- Components under 150 lines
- useCallback for handlers passed to children
- expo-image over react-native Image
- expo-haptics on interactive elements