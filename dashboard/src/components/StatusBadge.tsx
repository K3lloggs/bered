import type { OrderStatus } from '../types';
import { STATUS_LABEL } from '../utils';

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABEL[status]}</span>;
}
