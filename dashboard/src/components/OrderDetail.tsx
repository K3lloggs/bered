import { useState } from 'react';
import { updateStatus } from '../lib/orders';
import type { OrderStatus, RepairOrder } from '../types';
import { STATUS_FLOW, STATUS_LABEL, formatDate, smsHref, telHref } from '../utils';
import { StatusBadge } from './StatusBadge';
import { EstimateForm } from './EstimateForm';

export function OrderDetail({ order }: { order: RepairOrder | null }) {
  if (!order) {
    return <div className="pane-empty">Select a repair to view details.</div>;
  }
  // key forces internal state (estimate form, status busy) to reset per order.
  return <OrderDetailInner key={order.id} order={order} />;
}

function OrderDetailInner({ order }: { order: RepairOrder }) {
  const [busyStatus, setBusyStatus] = useState<OrderStatus | null>(null);
  const { customer, item, service } = order;

  const changeStatus = async (status: OrderStatus) => {
    if (status === order.status) return;
    setBusyStatus(status);
    try {
      await updateStatus(order.id, status);
    } finally {
      setBusyStatus(null);
    }
  };

  return (
    <div className="detail">
      <div className="detail-header">
        <div>
          <div className="detail-ref">{order.referenceNumber}</div>
          <div className="detail-date">Submitted {formatDate(order.createdAt)}</div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <section className="section">
        <h3 className="section-title">Customer</h3>
        <div className="kv">
          <span className="k">Name</span>
          <span className="v">{customer.name}</span>
        </div>
        <div className="kv">
          <span className="k">Phone</span>
          <span className="v">
            <a href={telHref(customer.phone)}>{customer.phone}</a>
          </span>
        </div>
        {customer.email ? (
          <div className="kv">
            <span className="k">Email</span>
            <span className="v">
              <a href={`mailto:${customer.email}`}>{customer.email}</a>
            </span>
          </div>
        ) : null}
        <div className="kv">
          <span className="k">Prefers</span>
          <span className="v">{customer.preferredContact}</span>
        </div>
        <div className="contact-btns">
          <a className="btn btn-ghost btn-sm" href={telHref(customer.phone)}>Call</a>
          <a className="btn btn-ghost btn-sm" href={smsHref(customer.phone)}>Text</a>
          {customer.email ? (
            <a className="btn btn-ghost btn-sm" href={`mailto:${customer.email}`}>Email</a>
          ) : null}
        </div>
      </section>

      <section className="section">
        <h3 className="section-title">Item</h3>
        <div className="kv"><span className="k">Type</span><span className="v">{item.type}</span></div>
        <div className="kv"><span className="k">Metal</span><span className="v">{item.metal}</span></div>
        <div className="kv">
          <span className="k">Gemstones</span>
          <span className="v">{item.gemstones.length ? item.gemstones.join(', ') : '—'}</span>
        </div>
        {item.notes ? (
          <div className="kv"><span className="k">Notes</span><span className="v">{item.notes}</span></div>
        ) : null}
      </section>

      <section className="section">
        <h3 className="section-title">Repair Needed</h3>
        {service.currentSize || service.requestedSize ? (
          <div className="kv">
            <span className="k">Sizing</span>
            <span className="v">
              {service.currentSize || '?'} → {service.requestedSize || '?'}
              {service.sizingDirection ? ` (${service.sizingDirection})` : ''}
            </span>
          </div>
        ) : null}
        <div className="kv">
          <span className="k">Wear</span>
          <span className="v">{service.visibleWear.length ? service.visibleWear.join(', ') : '—'}</span>
        </div>
        <div className="kv kv-block">
          <span className="k">Description</span>
          <span className="v">{service.description}</span>
        </div>
      </section>

      {order.photos.length > 0 ? (
        <section className="section">
          <h3 className="section-title">Photos</h3>
          <div className="photos">
            {order.photos.map((url, i) => (
              <a key={i} href={url} target="_blank" rel="noreferrer" className="photo">
                <img src={url} alt={`Repair photo ${i + 1}`} />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section className="section">
        <h3 className="section-title">Update Status</h3>
        <div className="status-actions">
          {STATUS_FLOW.map((st) => (
            <button
              key={st}
              className={`status-btn ${order.status === st ? 'current' : ''}`}
              disabled={busyStatus !== null || order.status === st}
              onClick={() => changeStatus(st)}
            >
              {STATUS_LABEL[st]}
            </button>
          ))}
          <button
            className={`status-btn cancel ${order.status === 'cancelled' ? 'current' : ''}`}
            disabled={busyStatus !== null || order.status === 'cancelled'}
            onClick={() => changeStatus('cancelled')}
          >
            {STATUS_LABEL.cancelled}
          </button>
        </div>
      </section>

      <section className="section">
        <h3 className="section-title">Estimate</h3>
        <EstimateForm order={order} />
      </section>
    </div>
  );
}
