import { collection, setDoc, serverTimestamp, query, where, getDocs, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebase';
import type { RepairFormState } from '../context/RepairFormContext';

function generateRef(): string {
  const yr = new Date().getFullYear();
  const n = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  return `BRD-${yr}-${n}`;
}

// Map an image MIME type to a sensible file extension. Anything we don't
// recognize still uploads — we just fall back to a generic extension.
const EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/avif': 'avif',
  'image/bmp': 'bmp',
  'image/tiff': 'tiff',
  'image/svg+xml': 'svg',
};

// Pull an extension out of a uri (works for file paths and data: URLs) so we
// can still guess the type when the blob doesn't report one.
function contentTypeFromUri(uri: string): string | null {
  const data = uri.match(/^data:(image\/[a-z0-9.+-]+)/i);
  if (data) return data[1].toLowerCase();
  const ext = uri.split('?')[0].split('.').pop()?.toLowerCase();
  if (!ext) return null;
  const found = Object.entries(EXT_BY_TYPE).find(([, e]) => e === ext);
  return found ? found[0] : null;
}

// Upload one image and return its download URL. Accepts ANY image format:
// the content type is taken from the blob, then the uri, then falls back to
// jpeg — and the stored file gets the matching extension.
async function uploadOne(orderId: string, uri: string, index: number): Promise<string> {
  const resp = await fetch(uri);
  if (!resp.ok) throw new Error(`Could not read photo ${index + 1} (${resp.status})`);
  const blob = await resp.blob();

  // RN's fetch().blob() often reports an empty or octet-stream type, which
  // would fail the Storage rule's image/* check. Resolve a real image type.
  let contentType = blob.type && blob.type.startsWith('image/') ? blob.type : '';
  if (!contentType) contentType = contentTypeFromUri(uri) ?? 'image/jpeg';

  const ext = EXT_BY_TYPE[contentType] ?? 'jpg';
  const photoRef = ref(storage, `repairs/${orderId}/photo_${index + 1}.${ext}`);
  await uploadBytes(photoRef, blob, {
    contentType,
    cacheControl: 'public, max-age=31536000',
  });
  return getDownloadURL(photoRef);
}

// Upload all selected photos. Resilient by design: a single photo that fails
// (unreadable uri, network blip) is logged and skipped rather than aborting
// the whole submission — the order and the photos that DID upload are kept.
export async function uploadPhotos(orderId: string, uris: string[]): Promise<string[]> {
  const results = await Promise.allSettled(
    uris.map((uri, i) => uploadOne(orderId, uri, i)),
  );
  const urls: string[] = [];
  for (const r of results) {
    if (r.status === 'fulfilled') urls.push(r.value);
    else console.warn('[uploadPhotos] a photo failed to upload:', r.reason);
  }
  return urls;
}

export async function submitRepairOrder(form: RepairFormState): Promise<string> {
  const referenceNumber = generateRef();

  // Dev/preview mode: no real Firebase project yet. Simulate a network round-trip
  // so the submit button shows its loading state and the flow completes end-to-end.
  if (!isFirebaseConfigured) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return referenceNumber;
  }

  // Pre-generate the order id so photos can upload under repairs/{id}/ and be
  // written as part of the INITIAL create. Firestore rules let a customer
  // CREATE an order but not UPDATE arbitrary fields — so a follow-up
  // updateDoc({ photos }) is denied and the URLs never land in the doc (the
  // file reaches Storage, but the dashboard has nothing to render). Including
  // the photo URLs in the create payload is what actually persists them.
  const orderRef = doc(collection(db, 'orders'));

  // Photos are best-effort and must not abort the submission. uploadPhotos
  // already skips individual failures; guard the whole call too.
  let photos: string[] = [];
  if (form.photoUris.length > 0) {
    try {
      photos = await uploadPhotos(orderRef.id, form.photoUris);
    } catch (e) {
      console.warn('[submitRepairOrder] photo upload failed, saving order without photos:', e);
    }
  }

  await setDoc(orderRef, {
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    status: 'submitted', referenceNumber,
    customer: { name: form.name, phone: form.phone, email: form.email || null, preferredContact: form.contactMethod },
    item: { type: form.itemType, metal: form.metal, gemstones: form.gemstones, notes: form.itemNotes || null },
    service: {
      currentSize: form.currentSize || null, requestedSize: form.requestedSize || null,
      sizingDirection: form.sizingDirection || null, visibleWear: form.wear, description: form.description,
    },
    photos,
  });
  return referenceNumber;
}

export interface LookupResult {
  id: string;
  referenceNumber: string;
  status: string;
  customerName: string;
  itemType: string;
  estimate?: { amount: number; turnaround: string } | null;
}

export async function lookupOrder(refNum: string, phone: string): Promise<LookupResult | null> {
  const ref = refNum.trim().toUpperCase();

  // Dev/preview mode: no real backend. Return a demo order for any well-formed
  // reference number so the status UI is testable.
  if (!isFirebaseConfigured) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    if (!/^BRD-\d{4}-\d{4}$/.test(ref)) return null;
    return {
      id: 'demo',
      referenceNumber: ref,
      status: 'reviewed',
      customerName: 'Demo Customer',
      itemType: 'Solitaire Ring',
      estimate: null,
    };
  }

  const q = query(
    collection(db, 'orders'),
    where('referenceNumber', '==', ref),
    where('customer.phone', '==', phone),
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const data = snap.docs[0].data();
  return {
    id: snap.docs[0].id,
    referenceNumber: data.referenceNumber,
    status: data.status,
    customerName: data.customer?.name ?? '',
    itemType: data.item?.type ?? '',
    estimate: data.estimate ?? null,
  };
}
