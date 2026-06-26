import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth';
import { subscribeOrders } from '../lib/orders';
import type { OrderStatus, RepairOrder } from '../types';
import { STATUS_LABEL } from '../utils';
import { OrderList } from './OrderList';
import { OrderDetail } from './OrderDetail';

type Filter = OrderStatus | 'all';

const STAT_FILTERS: Filter[] = ['all', 'submitted', 'reviewed', 'quoted', 'in_progress', 'ready'];

export function Dashboard() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<RepairOrder[]>([]);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsub = subscribeOrders(
      (data) => {
        setOrders(data);
        setLoading(false);
      },
      (err) => {
        setLoadError(err.message);
        setLoading(false);
      },
    );
    return unsub;
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.referenceNumber.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  const selected = orders.find((o) => o.id === selectedId) ?? null;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          BERED <span className="brand-sub">Repairs</span>
        </div>
        <div className="topbar-right">
          <span className="email">{user?.email}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => logout()}>
            Log Out
          </button>
        </div>
      </header>

      <div className="stats">
        {STAT_FILTERS.map((f) => (
          <button
            key={f}
            className={`stat ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            <span className="stat-num">{counts[f] ?? 0}</span>
            <span className="stat-label">{f === 'all' ? 'All' : STATUS_LABEL[f]}</span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Search by reference, name, or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="result-count">{visible.length} shown</span>
      </div>

      <main className="main">
        <section className="list-pane">
          {loading ? (
            <div className="pane-empty">Loading repairs…</div>
          ) : loadError ? (
            <div className="pane-empty error-text">
              Couldn’t load orders. Check your Firestore rules allow authenticated reads.
            </div>
          ) : visible.length === 0 ? (
            <div className="pane-empty">No repairs match.</div>
          ) : (
            <OrderList orders={visible} selectedId={selectedId} onSelect={setSelectedId} />
          )}
        </section>
        <section className="detail-pane">
          <OrderDetail order={selected} />
        </section>
      </main>
    </div>
  );
}
