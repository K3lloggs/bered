import type { RepairOrder } from '../types';
import { StatusBadge } from './StatusBadge';
import { timeAgo } from '../utils';

interface OrderListProps {
  orders: RepairOrder[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function OrderList({ orders, selectedId, onSelect }: OrderListProps) {
  return (
    <ul className="order-list">
      {orders.map((o) => (
        <li key={o.id}>
          <button
            className={`order-row ${o.id === selectedId ? 'selected' : ''}`}
            onClick={() => onSelect(o.id)}
          >
            <div className="order-row-top">
              <span className="row-ref">{o.referenceNumber}</span>
              <StatusBadge status={o.status} />
            </div>
            <div className="row-name">{o.customer.name}</div>
            <div className="row-meta">
              <span>{o.item.type || 'Item'}</span>
              <span className="dot">·</span>
              <span>{o.photos.length} photo{o.photos.length === 1 ? '' : 's'}</span>
              <span className="dot">·</span>
              <span>{timeAgo(o.createdAt)}</span>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
