import type { Timestamp } from 'firebase/firestore';
import type { OrderStatus } from './types';

// Lifecycle order the owner advances through (cancelled is a side exit).
export const STATUS_FLOW: OrderStatus[] = [
  'submitted',
  'reviewed',
  'quoted',
  'approved',
  'in_progress',
  'ready',
  'picked_up',
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  submitted: 'New',
  reviewed: 'Reviewed',
  quoted: 'Quoted',
  approved: 'Approved',
  in_progress: 'In Progress',
  ready: 'Ready',
  picked_up: 'Picked Up',
  cancelled: 'Cancelled',
};

export function formatDate(ts: Timestamp | null): string {
  if (!ts) return '—';
  const d = ts.toDate();
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(ts: Timestamp | null): string {
  if (!ts) return '—';
  const d = ts.toDate();
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function timeAgo(ts: Timestamp | null): string {
  if (!ts) return '';
  const secs = Math.floor((Date.now() - ts.toDate().getTime()) / 1000);
  if (secs < 60) return 'just now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

// Strip formatting to a tel:/sms: friendly number.
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function smsHref(phone: string): string {
  return `sms:${phone.replace(/[^\d+]/g, '')}`;
}
