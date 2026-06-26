import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { OrderStatus, RepairOrder } from '../types';

// Live subscription to all orders, newest first. Returns the unsubscribe fn.
export function subscribeOrders(
  onData: (orders: RepairOrder[]) => void,
  onError?: (e: Error) => void,
) {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RepairOrder, 'id'>) })));
    },
    (err) => onError?.(err),
  );
}

export async function updateStatus(id: string, status: OrderStatus) {
  await updateDoc(doc(db, 'orders', id), { status, updatedAt: serverTimestamp() });
}

export interface EstimateInput {
  amount: number;
  turnaround: string;
  repairLimits?: string;
}

// Saving an estimate also moves the order to "quoted".
export async function saveEstimate(id: string, est: EstimateInput) {
  await updateDoc(doc(db, 'orders', id), {
    estimate: {
      amount: est.amount,
      turnaround: est.turnaround,
      repairLimits: est.repairLimits?.trim() || null,
      sentAt: serverTimestamp(),
    },
    status: 'quoted',
    updatedAt: serverTimestamp(),
  });
}
