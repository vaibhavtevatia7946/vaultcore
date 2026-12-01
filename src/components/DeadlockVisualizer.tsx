'use client';

import React from 'react';
import { ShieldCheck, AlertCircle } from 'lucide-react';

interface DeadlockVisualizerProps {
  isUnsafeMode: boolean;
}

export const DeadlockVisualizer: React.FC<DeadlockVisualizerProps> = ({ isUnsafeMode }) => {
  return (
    <div className="mintora-card p-5 space-y-3.5">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
        <div className="flex items-center gap-2.5">
          {isUnsafeMode ? (
            <AlertCircle className="w-4 h-4 text-[var(--bad)]" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-[var(--good)]" />
          )}
          <div>
            <h4 className="text-[13.5px] font-semibold text-[var(--ink)]">
              {isUnsafeMode
                ? 'Deadlock Hazard: Circular Wait Condition'
                : 'Dijkstra Resource Ordering: Deterministic Lock Sequence'}
            </h4>
            <p className="text-[12px] text-[var(--muted)]">
              {isUnsafeMode
                ? 'Unordered thread locking permits cross-transfers to mutually block indefinitely'
                : 'Lexicographical sorting forces min(ID_A, ID_B) first, eliminating circular wait'}
            </p>
          </div>
        </div>

        <span
          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
            isUnsafeMode
              ? 'bg-[var(--bad-soft)] text-[var(--bad)]'
              : 'bg-[var(--good-soft)] text-[var(--good)]'
          }`}
        >
          {isUnsafeMode ? 'Unsafe' : 'Protected'}
        </span>
      </div>

      {isUnsafeMode ? (
        <div className="p-3.5 rounded-[14px] bg-[var(--bad-soft)] space-y-2.5 text-[12px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono">
            <div className="p-3 rounded-[12px] bg-[var(--card)] border border-[var(--line)] space-y-1">
              <span className="text-[10.5px] text-[var(--muted)]">THREAD 1 (Aarav → Priya)</span>
              <div className="text-[var(--good)] font-semibold">Holds: acc_aarav</div>
              <div className="text-[var(--bad)] font-semibold">Waiting for: acc_priya (BLOCKED)</div>
            </div>
            <div className="p-3 rounded-[12px] bg-[var(--card)] border border-[var(--line)] space-y-1">
              <span className="text-[10.5px] text-[var(--muted)]">THREAD 2 (Priya → Aarav)</span>
              <div className="text-[var(--good)] font-semibold">Holds: acc_priya</div>
              <div className="text-[var(--bad)] font-semibold">Waiting for: acc_aarav (BLOCKED)</div>
            </div>
          </div>
          <p className="text-[12px] text-[var(--bad)] font-semibold text-center">
            Circular dependency: neither thread can proceed. Both threads hang forever.
          </p>
        </div>
      ) : (
        <div className="p-3.5 rounded-[14px] bg-[var(--card-2)] space-y-2.5 text-[12px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono">
            <div className="p-3 rounded-[12px] bg-[var(--card)] border border-[var(--line)] space-y-1">
              <span className="text-[10.5px] text-[var(--muted)]">THREAD 1 (Aarav → Priya)</span>
              <div className="text-[var(--ink)] font-semibold">
                1. Lock(acc_aarav) → 2. Lock(acc_priya)
              </div>
            </div>
            <div className="p-3 rounded-[12px] bg-[var(--card)] border border-[var(--line)] space-y-1">
              <span className="text-[10.5px] text-[var(--muted)]">THREAD 2 (Priya → Aarav)</span>
              <div className="text-[var(--ink)] font-semibold">
                1. Lock(acc_aarav) → 2. Lock(acc_priya)
              </div>
            </div>
          </div>
          <p className="text-[12px] text-[var(--good)] font-semibold text-center">
            Both threads acquire resources in identical sequence. Circular wait is mathematically eliminated.
          </p>
        </div>
      )}
    </div>
  );
};
