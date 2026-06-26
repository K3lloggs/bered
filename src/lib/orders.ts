import { collection, addDoc, serverTimestamp, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebase';
import type { RepairFormState } from '../context/RepairFormContext';

function generateRef(): string {
  const yr = new Date().getFullYear();
  const n = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  return `BRD-${yr}-${n}`;
}

export async function uploadPhotos(orderId: string, uris: string[]): Promise<string[]> {
  const urls: string[] = [];
  for (let i = 0; i < uris.length; i++) {
    const resp = await fetch(uris[i]);
    const blob = await resp.blob();
    const photoRef = ref(storage, `repairs/${orderId}/photo_${i + 1}.jpg`);
    await uploadBytes(photoRef, blob);
    urls.push(await getDownloadURL(photoRef));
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

  const docRef = await addDoc(collection(db, 'orders'), {
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    status: 'submitted', referenceNumber,
    customer: { name: form.name, phone: form.phone, email: form.email || null, preferredContact: form.contactMethod },
    item: { type: form.itemType, metal: form.metal, gemstones: form.gemstones, notes: form.itemNotes || null },
    service: {
      currentSize: form.currentSize || null, requestedSize: form.requestedSize || null,
      sizingDirection: form.sizingDirection || null, visibleWear: form.wear, description: form.description,
    },
    photos: [],
  });
  if (form.photoUris.length > 0) {
    const urls = await uploadPhotos(docRef.id, form.photoUris);
    await updateDoc(doc(db, 'orders', docRef.id), { photos: urls });
  }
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
