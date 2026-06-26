import { useState, type FormEvent } from 'react';
import { saveEstimate } from '../lib/orders';
import type { RepairOrder } from '../types';
import { formatCurrency, formatDateTime } from '../utils';

export function EstimateForm({ order }: { order: RepairOrder }) {
  const existing = order.estimate ?? null;
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [turnaround, setTurnaround] = useState(existing?.turnaround ?? '');
  const [repairLimits, setRepairLimits] = useState(existing?.repairLimits ?? '');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amountNum = Number(amount);
    if (!Number.isFinite(amountNum) || amountNum <= 0 || !turnaround.trim()) return;
    setBusy(true);
    setSaved(false);
    try {
      await saveEstimate(order.id, { amount: amountNum, turnaround: turnaround.trim(), repairLimits });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="estimate-form" onSubmit={onSubmit}>
      {existing ? (
        <div className="estimate-existing">
          Current estimate: <strong>{formatCurrency(existing.amount)}</strong> · {existing.turnaround}
          {existing.sentAt ? <span className="muted"> — sent {formatDateTime(existing.sentAt)}</span> : null}
        </div>
      ) : null}

      <div className="estimate-row">
        <label className="field field-amount">
          <span className="field-label">Amount (USD)</span>
          <input
            className="input"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
            placeholder="120"
            required
          />
        </label>
        <label className="field field-grow">
          <span className="field-label">Turnaround</span>
          <input
            className="input"
            value={turnaround}
            onChange={(e) => setTurnaround(e.target.value)}
            placeholder="e.g. 5–7 business days"
            required
          />
        </label>
      </div>

      <label className="field">
        <span className="field-label">Repair limits / notes (optional)</span>
        <textarea
          className="input textarea"
          value={repairLimits}
          onChange={(e) => setRepairLimits(e.target.value)}
          placeholder="e.g. Price assumes no stone replacement; final quote after inspection."
          rows={2}
        />
      </label>

      <div className="estimate-actions">
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Sending…' : existing ? 'Update Estimate' : 'Send Estimate'}
        </button>
        {saved ? <span className="saved-note">Saved · customer marked as quoted</span> : null}
      </div>
    </form>
  );
}
