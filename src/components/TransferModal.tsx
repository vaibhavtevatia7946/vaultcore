'use client';

import React, { useState, useEffect } from 'react';
import { Account, Transaction, TwoPhaseHold } from '@/lib/types';
import { Key, RotateCcw, CheckCircle2, AlertCircle, X } from 'lucide-react';

interface TransferModalProps {
  accounts: Account[];
  activeHolds?: TwoPhaseHold[];
  sourceId: string;
  destId: string;
  setSourceId: (id: string) => void;
  setDestId: (id: string) => void;
  onTransferSuccess: () => void;
  defaultMode?: 'INSTANT' | 'TWOPHASE';
  onClose?: () => void;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  accounts,
  activeHolds = [],
  sourceId,
  destId,
  setSourceId,
  setDestId,
  onTransferSuccess,
  defaultMode = 'INSTANT',
  onClose,
}) => {
  const [mode, setMode] = useState<'INSTANT' | 'TWOPHASE'>(defaultMode);
  const [amount, setAmount] = useState<string>('1500.00');
  const [description, setDescription] = useState<string>('Vendor invoice settlement');
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [holdActionLoading, setHoldActionLoading] = useState<string | null>(null);

  const [lastResult, setLastResult] = useState<{
    success: boolean;
    tx?: Transaction;
    replayed?: boolean;
    error?: string;
  } | null>(null);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  const generateNewKey = () => {
    const rrn = `RRN_${Date.now()}_${Math.floor(100000 + Math.random() * 900000)}`;
    setIdempotencyKey(rrn);
  };

  useEffect(() => {
    generateNewKey();
    if (!sourceId && accounts.length > 0) {
      setSourceId(accounts[0].id);
    }
    if (!destId && accounts.length > 1) {
      setDestId(accounts[1].id);
    }
  }, [accounts]);

  const sourceAccount = accounts.find((a) => a.id === sourceId);
  const isInsufficient = sourceAccount && Number(amount) > sourceAccount.balance;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceId || !destId || !amount || !idempotencyKey) return;

    setIsSubmitting(true);
    setLastResult(null);

    try {
      if (mode === 'INSTANT') {
        const res = await fetch('/api/transfer', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify({
            sourceAccountId: sourceId,
            destinationAccountId: destId,
            amount: parseFloat(amount),
            description,
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setLastResult({
            success: true,
            tx: data.data,
            replayed: data.replayedFromCache,
          });
          onTransferSuccess();
        } else {
          setLastResult({
            success: false,
            error: data.error || 'Transfer failed',
          });
        }
      } else {
        const res = await fetch('/api/hold', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify({
            action: 'create',
            sourceAccountId: sourceId,
            destinationAccountId: destId,
            amount: parseFloat(amount),
            description,
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setLastResult({ success: true });
          onTransferSuccess();
        } else {
          setLastResult({
            success: false,
            error: data.error || 'Pre-auth hold failed',
          });
        }
      }
    } catch (err: any) {
      setLastResult({
        success: false,
        error: err.message || 'Network error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCaptureHold = async (holdId: string) => {
    setHoldActionLoading(holdId);
    try {
      const res = await fetch('/api/hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'capture', holdId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onTransferSuccess();
      } else {
        alert(data.error || 'Capture failed');
      }
    } catch (err: any) {
      alert(err.message || 'Capture failed');
    } finally {
      setHoldActionLoading(null);
    }
  };

  const handleVoidHold = async (holdId: string) => {
    setHoldActionLoading(holdId);
    try {
      const res = await fetch('/api/hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'void', holdId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onTransferSuccess();
      } else {
        alert(data.error || 'Void failed');
      }
    } catch (err: any) {
      alert(err.message || 'Void failed');
    } finally {
      setHoldActionLoading(null);
    }
  };

  return (
    <div className="mintora-card p-5 space-y-4">
      {/* Header with Segment Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line)]">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--ink)]">
            Payment Transfer
          </h3>
          <p className="text-[12px] text-[var(--muted)]">
            Atomic double-entry ledger settlement
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-[3px] rounded-[11px] bg-[var(--card-2)] text-[11.5px] font-semibold">
            <button
              type="button"
              onClick={() => setMode('INSTANT')}
              className={`px-2.5 py-1 rounded-[8px] transition-all ${
                mode === 'INSTANT'
                  ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Direct Transfer
            </button>
            <button
              type="button"
              onClick={() => setMode('TWOPHASE')}
              className={`px-2.5 py-1 rounded-[8px] transition-all ${
                mode === 'TWOPHASE'
                  ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Pre-Auth Hold
            </button>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--card-2)] transition-colors"
              aria-label="Close transfer dialog"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Payer and Payee selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1">
              Debit Account
            </label>
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3 py-2 text-[12.5px] text-[var(--ink)] font-medium focus:outline-none"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — ₹{a.balance.toLocaleString('en-IN')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1">
              Credit Account
            </label>
            <select
              value={destId}
              onChange={(e) => setDestId(e.target.value)}
              className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3 py-2 text-[12.5px] text-[var(--ink)] font-medium focus:outline-none"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id} disabled={a.id === sourceId}>
                  {a.name} {a.id === sourceId ? '(Debit)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[12px] font-semibold text-[var(--ink-2)]">
              Amount (INR)
            </label>
            {sourceAccount && (
              <span
                className={`text-[11.5px] font-mono-num ${
                  isInsufficient
                    ? 'text-[var(--bad)] font-semibold'
                    : 'text-[var(--muted)]'
                }`}
              >
                Avail: ₹{sourceAccount.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            )}
          </div>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] font-semibold text-[15px]">
              ₹
            </span>
            <input
              type="number"
              step="1"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] pl-8 pr-3 py-2 text-[15px] font-mono-num font-bold text-[var(--ink)] focus:outline-none"
              placeholder="0.00"
            />
          </div>

          {/* Quick preset chips */}
          <div className="flex items-center gap-1.5 mt-2">
            {['250', '650', '1500', '5000'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(preset)}
                className={`px-2.5 py-1 rounded-[8px] text-[11.5px] font-semibold font-mono-num transition-colors ${
                  amount === preset
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'bg-[var(--card-2)] hover:bg-[var(--accent-soft)] text-[var(--ink-2)]'
                }`}
              >
                ₹{preset}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1">
            Memo / Remarks
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3 py-2 text-[12.5px] text-[var(--ink)] focus:outline-none"
            placeholder="Reference description"
          />
        </div>

        {/* Idempotency Key */}
        <div className="p-3 rounded-[13px] bg-[var(--card-2)] border border-[var(--line)] space-y-1.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-[var(--ink-2)] flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              <span>Idempotency Key (RRN)</span>
            </span>
            <button
              type="button"
              onClick={generateNewKey}
              className="text-[11.5px] font-semibold text-[var(--accent-text)] hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Regenerate</span>
            </button>
          </div>
          <input
            type="text"
            value={idempotencyKey}
            onChange={(e) => setIdempotencyKey(e.target.value)}
            className="w-full bg-[var(--card)] border border-[var(--line)] rounded-[9px] px-2.5 py-1.5 text-[11.5px] font-mono text-[var(--ink)] focus:outline-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || Boolean(isInsufficient) || !amount || Number(amount) <= 0}
          className="w-full h-[42px] rounded-[11px] bg-[var(--accent)] hover:bg-[var(--accent-hi)] text-white text-[13.5px] font-semibold shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <span>Processing Transaction...</span>
          ) : (
            <span>
              {mode === 'INSTANT'
                ? `Post Transfer of ₹${Number(amount || 0).toLocaleString('en-IN')}`
                : `Authorize Hold of ₹${Number(amount || 0).toLocaleString('en-IN')}`}
            </span>
          )}
        </button>
      </form>

      {/* Result Callout */}
      {lastResult && (
        <div
          className={`p-3 rounded-[12px] text-[12.5px] flex items-start gap-2.5 ${
            lastResult.success
              ? 'bg-[var(--good-soft)] text-[var(--good)]'
              : 'bg-[var(--bad-soft)] text-[var(--bad)]'
          }`}
        >
          {lastResult.success ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <div className="font-semibold">
              {lastResult.success
                ? mode === 'INSTANT'
                  ? lastResult.replayed
                    ? 'Replayed from Idempotency Cache'
                    : 'Transfer Settled'
                  : 'Pre-Auth Hold Placed'
                : 'Transaction Failed'}
            </div>
            <div className="opacity-90 font-mono text-[11.5px]">
              {lastResult.error ||
                (lastResult.tx &&
                  `Txn: ${lastResult.tx.id} · ${lastResult.tx.executionTimeMs}ms`)}
            </div>
          </div>
        </div>
      )}

      {/* Two-Phase Holds Table */}
      {mode === 'TWOPHASE' && activeHolds.filter((h) => h.status === 'HELD').length > 0 && (
        <div className="pt-3 border-t border-[var(--line)] space-y-2">
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--ink)]">
            <span>Pending Pre-Auth Holds</span>
            <span className="font-mono-num text-[var(--muted)]">
              {activeHolds.filter((h) => h.status === 'HELD').length}
            </span>
          </div>

          <div className="space-y-1.5">
            {activeHolds
              .filter((h) => h.status === 'HELD')
              .map((hold) => (
                <div
                  key={hold.id}
                  className="p-3 rounded-[12px] bg-[var(--card-2)] border border-[var(--line)] flex items-center justify-between text-[12px]"
                >
                  <div>
                    <div className="font-bold text-[var(--ink)] font-mono-num">
                      ₹{hold.amount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11.5px] text-[var(--muted)]">
                      {hold.sourceAccountName} → {hold.destinationAccountName}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCaptureHold(hold.id)}
                      disabled={holdActionLoading === hold.id}
                      className="px-2.5 py-1 rounded-[8px] bg-[var(--accent)] hover:bg-[var(--accent-hi)] text-white text-[11px] font-semibold"
                    >
                      Capture
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVoidHold(hold.id)}
                      disabled={holdActionLoading === hold.id}
                      className="px-2.5 py-1 rounded-[8px] bg-[var(--card)] border border-[var(--line)] hover:bg-[var(--bad-soft)] text-[var(--ink-2)] text-[11px] font-semibold"
                    >
                      Void
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
