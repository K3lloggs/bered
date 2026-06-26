import type { Timestamp } from 'firebase/firestore';

export type OrderStatus =
  | 'submitted'
  | 'reviewed'
  | 'quoted'
  | 'approved'
  | 'in_progress'
  | 'ready'
  | 'picked_up'
  | 'cancelled';

export type ContactMethod = 'phone' | 'email' | 'text';

export interface RepairOrder {
  id: string;
  // createdAt/updatedAt can be null briefly while serverTimestamp() resolves.
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  status: OrderStatus;
  referenceNumber: string;
  customer: {
    name: string;
    phone: string;
    email?: string | null;
    preferredContact: ContactMethod;
    pushToken?: string;
  };
  item: {
    type: string;
    metal: string;
    gemstones: string[];
    notes?: string | null;
  };
  service: {
    currentSize?: string | null;
    requestedSize?: string | null;
    sizingDirection?: 'up' | 'down' | null;
    visibleWear: string[];
    description: string;
  };
  estimate?: {
    amount: number;
    turnaround: string;
    repairLimits?: string | null;
    sentAt: Timestamp | null;
  } | null;
  approval?: {
    approved: boolean;
    approvedAt: Timestamp | null;
    customerName: string;
  } | null;
  photos: string[];
}
