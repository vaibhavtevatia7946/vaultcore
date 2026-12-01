'use client';

import React, { useState } from 'react';
import { ConcurrencySimulationResult, InvariantAudit, Account } from '@/lib/types';
import { Play, Terminal } from 'lucide-react';
import { DeadlockVisualizer } from './DeadlockVisualizer';

interface ConcurrencyStressTesterProps {
  onSimulationFinished: () => void;
  audit: InvariantAudit | null;
  accounts?: Account[];
}

export const ConcurrencyStressTester: React.FC<ConcurrencyStressTesterProps> = ({
  onSimulationFinished,
  accounts = [],
}) => {
  const [concurrencyCount, setConcurrencyCount] = useState<number>(40);
  const [amountPerTransfer, setAmountPerTransfer] = useState<number>(250.0);
  const [bypassLocks, setBypassLocks] = useState<boolean>(false);
  const [sourceAccountId, setSourceAccountId] = useState<string>('acc_aarav');
  const [destinationAccountId, setDestinationAccountId] = useState<string>('acc_priya');

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [result, setResult] = useState<ConcurrencySimulationResult | null>(null);

  const runStressTest = async () => {
    setIsRunning(true);
    setResult(null);

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concurrencyCount,
          amountPerTransfer,
          bypassLocks,
          sourceAccountId,
          destinationAccountId,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResult(data.result);
        onSimulationFinished();
      } else {
        alert(data.error || 'Simulation failed');
      }
    } catch (err: any) {
      console.error('Stress test failed', err);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Configuration Header */}
      <div className="mintora-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[var(--ink)]">
              High-Concurrency Stress Testing Lab
            </h3>
            <p className="text-[12.5px] text-[var(--muted)]">
              Benchmark parallel cross-transfers and verify zero race-condition balance drift
            </p>
          </div>

          <button
            type="button"
            onClick={runStressTest}
            disabled={isRunning}
            className={`px-4 h-[40px] rounded-[11px] text-[13px] font-semibold shadow-sm text-white transition-all disabled:opacity-50 flex items-center gap-2 ${
              bypassLocks
                ? 'bg-[#b5361f] hover:bg-[#992b17]'
                : 'bg-[var(--accent)] hover:bg-[var(--accent-hi)]'
            }`}
          >
            {isRunning ? (
              <span>Executing {concurrencyCount} Workers...</span>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Run {concurrencyCount} Parallel Transfers</span>
              </>
            )}
          </button>
        </div>

        {/* Controls */}
        <div className="pt-3.5 border-t border-[var(--line)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[12px]">
          <div className="p-3 rounded-[14px] bg-[var(--card-2)] space-y-1.5">
            <span className="text-[11.5px] font-semibold text-[var(--muted)]">
              Target Accounts
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={sourceAccountId}
                onChange={(e) => setSourceAccountId(e.target.value)}
                className="bg-[var(--card)] border border-[var(--line)] rounded-[8px] px-2 py-1.5 text-[11.5px] font-semibold text-[var(--ink)]"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name.split(' ')[0]}
                  </option>
                ))}
              </select>
              <select
                value={destinationAccountId}
                onChange={(e) => setDestinationAccountId(e.target.value)}
                className="bg-[var(--card)] border border-[var(--line)] rounded-[8px] px-2 py-1.5 text-[11.5px] font-semibold text-[var(--ink)]"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name.split(' ')[0]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-3 rounded-[14px] bg-[var(--card-2)] space-y-2">
            <div className="flex justify-between text-[11.5px] text-[var(--muted)] font-semibold">
              <span>Concurrent Workers</span>
              <span className="font-mono-num text-[var(--ink)]">{concurrencyCount}</span>
            </div>
            <input
              type="range"
              min="10"
              max="80"
              step="5"
              value={concurrencyCount}
              onChange={(e) => setConcurrencyCount(Number(e.target.value))}
              disabled={isRunning}
              className="w-full accent-[#137a5c] h-1.5 bg-[var(--line)] rounded cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-[14px] bg-[var(--card-2)] space-y-2">
            <div className="flex justify-between text-[11.5px] text-[var(--muted)] font-semibold">
              <span>Amount / Worker</span>
              <span className="font-mono-num text-[var(--ink)]">₹{amountPerTransfer}</span>
            </div>
            <input
              type="range"
              min="50"
              max="1000"
              step="50"
              value={amountPerTransfer}
              onChange={(e) => setAmountPerTransfer(Number(e.target.value))}
              disabled={isRunning}
              className="w-full accent-[#137a5c] h-1.5 bg-[var(--line)] rounded cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-[14px] bg-[var(--card-2)] flex items-center justify-between gap-2">
            <div>
              <div className="text-[11.5px] font-semibold text-[var(--muted)]">Locking Engine</div>
              <div className="text-[11px] text-[var(--ink-2)]">
                {bypassLocks ? 'Unordered locks' : 'Resource ordered'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBypassLocks(!bypassLocks)}
              disabled={isRunning}
              className={`px-3 py-1 rounded-[9px] text-[11.5px] font-semibold transition-colors ${
                bypassLocks
                  ? 'bg-[var(--bad-soft)] text-[var(--bad)]'
                  : 'bg-[var(--good-soft)] text-[var(--good)]'
              }`}
            >
              {bypassLocks ? 'Unsafe' : 'Safe'}
            </button>
          </div>
        </div>
      </div>

      {/* Deadlock Visualizer */}
      <DeadlockVisualizer isUnsafeMode={bypassLocks} />

      {/* Metrics Result Grid */}
      {result && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="mintora-card p-4 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--muted)] uppercase">Throughput</span>
            <div className="text-[22px] font-bold font-mono-num text-[var(--ink)]">
              ~{result.tps} <span className="text-[12px] font-medium text-[var(--muted)]">TPS</span>
            </div>
            <span className="text-[11.5px] text-[var(--muted)] font-mono-num">
              {result.totalRequestsSent} in {result.totalExecutionTimeMs}ms
            </span>
          </div>

          <div className="mintora-card p-4 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--muted)] uppercase">Avg Latency</span>
            <div className="text-[22px] font-bold font-mono-num text-[var(--ink)]">
              {result.avgLatencyMs} <span className="text-[12px] font-medium text-[var(--muted)]">ms</span>
            </div>
            <span className="text-[11.5px] text-[var(--muted)]">Mean per request</span>
          </div>

          <div className="mintora-card p-4 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--muted)] uppercase">P95 Latency</span>
            <div className="text-[22px] font-bold font-mono-num text-[var(--ink)]">
              {result.p95LatencyMs} <span className="text-[12px] font-medium text-[var(--muted)]">ms</span>
            </div>
            <span className="text-[11.5px] text-[var(--muted)]">95th percentile</span>
          </div>

          <div className="mintora-card p-4 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--muted)] uppercase">Deadlocks Avoided</span>
            <div className="text-[22px] font-bold font-mono-num text-[var(--good)]">
              {result.deadlocksAvoided}
            </div>
            <span className="text-[11.5px] text-[var(--muted)]">Resource ordering</span>
          </div>

          <div className="mintora-card p-4 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--muted)] uppercase">Success Rate</span>
            <div className="text-[22px] font-bold font-mono-num text-[var(--ink)]">
              {Math.round((result.successfulTransfers / result.totalRequestsSent) * 100)}%
            </div>
            <span className="text-[11.5px] text-[var(--muted)] font-mono-num">
              {result.successfulTransfers} settled
            </span>
          </div>
        </div>
      )}

      {/* Terminal Log */}
      {result && result.logs && (
        <div className="mintora-card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--line)] bg-[var(--card-2)] flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
              <Terminal className="w-4 h-4 text-[var(--accent-text)]" />
              <span>Execution Telemetry Logs</span>
            </div>
            <span className="font-mono-num text-[11.5px] text-[var(--muted)]">
              {result.logs.length} entries
            </span>
          </div>
          <div className="p-4 bg-[var(--dark-card)] text-[var(--dark-ink)] font-mono text-[12px] max-h-52 overflow-y-auto space-y-1 mintora-scroll">
            {result.logs.map((log, index) => {
              const isError = log.includes('REJECTED') || log.includes('ERROR');
              const isAudit = log.includes('AUDIT');

              return (
                <div
                  key={index}
                  className={`leading-relaxed ${
                    isError
                      ? 'text-[#fca5a5]'
                      : isAudit
                      ? 'text-[#6ee7b7] font-semibold'
                      : 'text-[var(--dark-muted)]'
                  }`}
                >
                  <span className="opacity-50 mr-2.5">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {log}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
