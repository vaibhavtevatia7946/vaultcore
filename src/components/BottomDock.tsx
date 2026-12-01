'use client';

import React from 'react';
import { Landmark, ReceiptText, ShieldCheck, ShieldAlert, ArrowRight } from 'lucide-react';
import { InvariantAudit } from '@/lib/types';
import { VaultTab } from './Navbar';

interface BottomDockProps {
  accountsCount: number;
  totalLiquidity: number;
  audit: InvariantAudit | null;
  onNavigate: (tab: VaultTab) => void;
}

function formatCompactINR(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
  return `₹${amount.toFixed(0)}`;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  accountsCount,
  totalLiquidity,
  audit,
  onNavigate,
}) => {
  const isHealthy = audit?.isBalanced && audit?.isChainValid !== false;

  return (
    <footer className="hidden lg:flex items-end justify-between gap-4 h-[76px] shrink-0">
      {/* Left Dock Card */}
      <div className="notch notch--l w-[356px] xl:w-[368px] shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('accounts')}
          className="h-[66px] w-full rounded-full bg-[var(--stat)] text-[var(--stat-ink)] px-3 flex items-center justify-between gap-3 hover:brightness-110 transition-all text-left group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-[44px] h-[44px] rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Landmark className="w-[19px] h-[19px]" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold leading-tight font-mono-num whitespace-nowrap">
                {accountsCount} Accounts · {formatCompactINR(totalLiquidity)}
              </div>
              <div className="text-[12px] text-white/75 leading-tight mt-0.5 whitespace-nowrap">
                Row-locked core entities
              </div>
            </div>
          </div>
          <div className="w-[40px] h-[40px] rounded-full bg-white/12 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Center Dock Card */}
      <div className="notch notch--c w-[400px] xl:w-[424px] shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('ledger')}
          className="h-[66px] w-full rounded-full bg-[var(--stat)] text-[var(--stat-ink)] px-3 flex items-center justify-between gap-3 hover:brightness-110 transition-all text-left group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-[44px] h-[44px] rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <ReceiptText className="w-[19px] h-[19px]" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold leading-tight font-mono-num whitespace-nowrap">
                {audit?.totalLedgerEntries ?? 0} Postings · {audit?.totalTransactions ?? 0} Txns
              </div>
              <div className="text-[12px] text-white/75 leading-tight mt-0.5 whitespace-nowrap">
                Serializable locks · Δ ₹{(audit?.delta ?? 0).toFixed(2)}
              </div>
            </div>
          </div>
          <div className="w-[40px] h-[40px] rounded-full bg-white/12 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Right Dock Card */}
      <div className="notch notch--r w-[356px] xl:w-[368px] shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('blockchain')}
          className={`h-[66px] w-full rounded-full px-3 flex items-center justify-between gap-3 hover:brightness-110 transition-all text-left group text-white ${
            isHealthy ? 'bg-[var(--stat)]' : 'bg-[#8f2414]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-[44px] h-[44px] rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              {isHealthy ? (
                <ShieldCheck className="w-[19px] h-[19px]" />
              ) : (
                <ShieldAlert className="w-[19px] h-[19px]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold leading-tight whitespace-nowrap">
                {isHealthy ? 'Chain Verified' : 'Tamper Detected'}
              </div>
              <div className="text-[12px] text-white/75 leading-tight mt-0.5 whitespace-nowrap">
                SHA-256 Merkle & RRN guard
              </div>
            </div>
          </div>
          <div className="w-[40px] h-[40px] rounded-full bg-white/12 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </div>
    </footer>
  );
};
