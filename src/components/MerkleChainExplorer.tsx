'use client';

import React, { useState } from 'react';
import { LedgerEntry, InvariantAudit } from '@/lib/types';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface MerkleChainExplorerProps {
  entries: LedgerEntry[];
  audit: InvariantAudit | null;
  onRefresh: () => void;
}

export const MerkleChainExplorer: React.FC<MerkleChainExplorerProps> = ({
  entries,
  audit,
  onRefresh,
}) => {
  const [isTampering, setIsTampering] = useState(false);
  const [isHealing, setIsHealing] = useState(false);

  const isChainCompromised = audit?.isChainValid === false || !audit?.isBalanced;
  const tamperedId = audit?.tamperedEntryId;
  const chronologicalEntries = [...entries].reverse();

  const handleSimulateTamper = async () => {
    setIsTampering(true);
    try {
      await fetch('/api/tamper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'tamper' }),
      });
      onRefresh();
    } catch (err) {
      console.error('Tamper simulation failed', err);
    } finally {
      setIsTampering(false);
    }
  };

  const handleHealChain = async () => {
    setIsHealing(true);
    try {
      await fetch('/api/tamper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'heal' }),
      });
      onRefresh();
    } catch (err) {
      console.error('Healing failed', err);
    } finally {
      setIsHealing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Panel */}
      <div className="mintora-card p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isChainCompromised ? 'bg-[var(--bad)] animate-pulse' : 'bg-[var(--good)]'
                }`}
              />
              <h3 className="text-[15px] font-semibold text-[var(--ink)]">
                Cryptographic SHA-256 Merkle Chain Verification
              </h3>
            </div>
            <p className="text-[12.5px] text-[var(--muted)] mt-0.5">
              Each block embeds the hash of its predecessor. Historical tampering breaks downstream hashes.
            </p>
          </div>

          <div>
            {isChainCompromised ? (
              <button
                type="button"
                onClick={handleHealChain}
                disabled={isHealing}
                className="px-4 h-[38px] rounded-[11px] bg-[var(--accent)] hover:bg-[var(--accent-hi)] text-white text-[12.5px] font-semibold shadow-sm transition-all flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isHealing ? 'animate-spin' : ''}`} />
                <span>Restore Chain</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSimulateTamper}
                disabled={isTampering || entries.length === 0}
                className="px-4 h-[38px] rounded-[11px] bg-[var(--bad-soft)] text-[var(--bad)] hover:brightness-95 text-[12.5px] font-semibold transition-all disabled:opacity-40"
              >
                Simulate Tamper (+₹5,000)
              </button>
            )}
          </div>
        </div>

        {isChainCompromised && (
          <div className="p-3.5 rounded-[12px] bg-[var(--bad-soft)] text-[var(--bad)] text-[12.5px] flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <div>
              <strong>Cryptographic mismatch detected:</strong> The hash at entry{' '}
              <span className="font-mono underline">{tamperedId}</span> does not match recorded block inputs.
            </div>
          </div>
        )}
      </div>

      {/* Grid of Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {chronologicalEntries.slice(-9).map((entry, idx) => {
          const isGenesis = entry.id === 'led_genesis_000';
          const isTamperedBlock = entry.id === tamperedId || entry.isTampered;
          const isDownstreamBroken =
            isChainCompromised && idx >= chronologicalEntries.findIndex((e) => e.id === tamperedId);

          return (
            <div
              key={entry.id}
              className={`mintora-card p-4 flex flex-col justify-between space-y-3 ${
                isTamperedBlock
                  ? 'ring-2 ring-[var(--bad)]'
                  : isDownstreamBroken
                  ? 'ring-2 ring-[var(--warn)]'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[var(--muted)] font-mono-num">
                  {isGenesis ? 'GENESIS BLOCK' : `BLOCK #${idx + 1}`}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-semibold ${
                    entry.type === 'CREDIT'
                      ? 'bg-[var(--good-soft)] text-[var(--good)]'
                      : 'bg-[var(--bad-soft)] text-[var(--bad)]'
                  }`}
                >
                  {entry.type}
                </span>
              </div>

              <div>
                <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                  {entry.accountName}
                </div>
                <div className="text-[18px] font-bold font-mono-num text-[var(--ink)] mt-0.5">
                  ₹{entry.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div className="pt-2.5 border-t border-[var(--line)] space-y-1 text-[11px] font-mono">
                <div className="flex justify-between text-[var(--muted)]">
                  <span>PREV:</span>
                  <span className="truncate max-w-[160px]">{entry.prevHash.substring(0, 14)}...</span>
                </div>
                <div className="flex justify-between text-[var(--ink-2)]">
                  <span>HASH:</span>
                  <span
                    className={`truncate max-w-[160px] font-semibold ${
                      isTamperedBlock ? 'text-[var(--bad)]' : ''
                    }`}
                  >
                    {entry.hash.substring(0, 14)}...
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
