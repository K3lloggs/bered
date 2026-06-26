import type { Timestamp } from 'firebase/firestore';

export type OrderStatus =
  | 'submitted' | 'reviewed' | 'quoted' | 'approved'
  | 'in_progress' | 'ready' | 'picked_up' | 'cancelled';

export type ContactMethod = 'phone' | 'email' | 'text';
export type SizingDirection = 'up' | 'down';

export interface Customer {
  name: string; phone: string; email?: string;
  preferredContact: ContactMethod; pushToken?: string;
}

export interface ItemDetails {
  type: string; metal: string; gemstones: string[]; notes?: string;
}

export interface ServiceDetails {
  currentSize?: string; requestedSize?: string;
  sizingDirection?: SizingDirection;
  visibleWear: string[]; description: string;
}

export interface Estimate {
  amount: number; turnaround: string;
  repairLimits?: string; sentAt: Timestamp;
}

export interface Approval {
  approved: boolean; approvedAt: Timestamp; customerName: string;
}

export interface RepairOrder {
  id: string; createdAt: Timestamp; updatedAt: Timestamp;
  status: OrderStatus; referenceNumber: string;
  customer: Customer; item: ItemDetails; service: ServiceDetails;
  estimate?: Estimate; approval?: Approval; photos: string[];
}
