'use client';

import React, { useState } from 'react';
import {
  Shield,
  RefreshCw,
  LayoutGrid,
  Wallet,
  ListOrdered,
  Terminal,
  Layers,
  Settings,
  HelpCircle,
  X,
  CheckCircle2,
  AlertTriangle,
  Sun,
  Moon,
  ShieldCheck,
} from 'lucide-react';
import { InvariantAudit } from '@/lib/types';

export type VaultTab =
  | 'dashboard'
  | 'accounts'
  | 'ledger'
  | 'stress-test'
  | 'blockchain'
  | 'architecture'
  | 'settings';

interface NavbarProps {
  audit: InvariantAudit | null;
  onReset: () => void;
  isResetting: boolean;
  activeTab: VaultTab;
  setActiveTab: (tab: VaultTab) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  operatorInitials: string;
  operatorName: string;
  onOpenProfile: () => void;
}

const NAV_ITEMS: { id: VaultTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'accounts', label: 'Accounts', icon: Wallet },
  { id: 'ledger', label: 'Ledger', icon: ListOrdered },
  { id: 'stress-test', label: 'Concurrency', icon: Terminal },
  { id: 'blockchain', label: 'Merkle', icon: Layers },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Navbar: React.FC<NavbarProps> = ({
  audit,
  onReset,
  isResetting,
  activeTab,
  setActiveTab,
  theme,
  onToggleTheme,
  operatorInitials,
  operatorName,
  onOpenProfile,
}) => {
  const [showAuditModal, setShowAuditModal] = useState(false);
  const isHealthy = audit?.isBalanced && audit?.isChainValid !== false;

  return (
    <>
      <header className="relative h-[74px] px-4 sm:px-[26px] flex items-center justify-between gap-3 shrink-0">
        {/* Left Brand */}
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2.5 shrink-0 text-left group"
        >
          <div className="w-[34px] h-[34px] rounded-[10px] bg-[var(--ink)] text-[var(--card)] flex items-center justify-center shadow-sm transition-transform group-hover:scale-[1.03]">
            <Shield className="w-[18px] h-[18px]" />
          </div>
          <span className="text-[20px] sm:text-[21px] font-bold tracking-[-0.02em] text-[var(--ink)] leading-none">
            VaultCore
          </span>
        </button>

        {/* Center Mintora Curved Notch Navigation (6 pills, exact Mintora rhythm) */}
        <div className="hidden lg:block notch notch--top absolute top-0 left-1/2 -translate-x-1/2 z-30">
          <nav
            aria-label="Primary navigation"
            className="flex items-center p-[5px] rounded-full bg-[var(--nav)] gap-0.5"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`h-[40px] px-3.5 xl:px-4 rounded-full flex items-center gap-2 text-[13.5px] font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--nav-pill)] text-[var(--nav-pill-ink)] shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)]'
                      : 'text-[var(--nav-ink)] opacity-85 hover:opacity-100 hover:bg-white/[0.08]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Tools (Mintora flat icon row + Avatar) */}
        <div className="flex items-center gap-1 ml-auto shrink-0">
          {/* Audit Proof Trigger with subtle status dot */}
          <button
            type="button"
            onClick={() => setShowAuditModal(true)}
            title={isHealthy ? 'Audit Balanced — Click for Invariance Proof' : 'Tamper Alert — Inspect Merkle Chain'}
            aria-label="Double-entry invariance proof"
            className="relative w-[38px] h-[38px] rounded-[11px] flex items-center justify-center text-[var(--ink-2)] hover:bg-[var(--card-3)] transition-colors"
          >
            <ShieldCheck className="w-[18px] h-[18px]" />
            <span
              className={`absolute top-2 right-2 w-2 h-2 rounded-full ring-2 ring-[var(--bg)] ${
                isHealthy ? 'bg-[#137a5c] dark:bg-[#22a07b]' : 'bg-[#b5361f] animate-pulse'
              }`}
            />
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            aria-label="Toggle theme"
            className="w-[38px] h-[38px] rounded-[11px] flex items-center justify-center text-[var(--ink-2)] hover:bg-[var(--card-3)] transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] text-amber-400" />
            ) : (
              <Moon className="w-[18px] h-[18px]" />
            )}
          </button>

          {/* Architecture & API Spec (?) */}
          <button
            type="button"
            onClick={() => setActiveTab('architecture')}
            title="Architecture & Technical Spec"
            aria-label="Architecture and API specification"
            className={`w-[38px] h-[38px] rounded-[11px] flex items-center justify-center transition-colors ${
              activeTab === 'architecture'
                ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'text-[var(--ink-2)] hover:bg-[var(--card-3)]'
            }`}
          >
            <HelpCircle className="w-[18px] h-[18px]" />
          </button>

          {/* Reset Snapshot */}
          <button
            type="button"
            onClick={onReset}
            disabled={isResetting}
            title="Reset ledger to initial snapshot"
            aria-label="Reset ledger snapshot"
            className="w-[38px] h-[38px] rounded-[11px] flex items-center justify-center text-[var(--ink-2)] hover:bg-[var(--card-3)] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-[17px] h-[17px] ${isResetting ? 'animate-spin' : ''}`} />
          </button>

          {/* Operator Profile Avatar */}
          <button
            type="button"
            onClick={onOpenProfile}
            title={`${operatorName} · Open Profile & Settings`}
            aria-label="Open operator profile"
            className="ml-1 w-[38px] h-[38px] rounded-full p-[2px] ring-[1.5px] ring-[var(--line-2)] hover:ring-[var(--accent)] transition-all shrink-0"
          >
            <div className="w-full h-full rounded-full bg-[#137a5c] text-white text-[12px] font-bold flex items-center justify-center tracking-tight">
              {operatorInitials}
            </div>
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Horizontal Pill Bar */}
      <div className="lg:hidden px-4 pb-2 shrink-0">
        <nav className="flex items-center p-1 rounded-full bg-[var(--nav)] overflow-x-auto gap-1 no-scrollbar">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`h-[34px] px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold transition-all shrink-0 ${
                  isActive
                    ? 'bg-[var(--nav-pill)] text-[var(--nav-pill-ink)] shadow-sm'
                    : 'text-[var(--nav-ink)] opacity-85 hover:opacity-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Double-Entry Audit Proof Modal */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
          <div className="mintora-card max-w-md w-full p-6 space-y-4 relative animate-fade-in-modal">
            <button
              type="button"
              onClick={() => setShowAuditModal(false)}
              className="absolute top-4 right-4 text-[var(--muted)] hover:text-[var(--ink)] p-1.5 rounded-lg hover:bg-[var(--card-2)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-[12px] flex items-center justify-center ${
                  isHealthy
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'bg-[var(--bad-soft)] text-[var(--bad)]'
                }`}
              >
                {isHealthy ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-[16px] font-semibold text-[var(--ink)]">
                  Double-Entry Invariance Proof
                </h3>
                <p className="text-[12.5px] text-[var(--muted)]">
                  Continuous mathematical & SHA-256 Merkle audit
                </p>
              </div>
            </div>

            <div className="p-4 rounded-[14px] bg-[var(--card-2)] space-y-2.5 text-[13px] font-mono-num">
              <div className="flex justify-between items-center text-[var(--muted)]">
                <span>Sum of All Credits</span>
                <span className="text-[var(--ink)] font-semibold">
                  ₹{(audit?.totalCredits || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center text-[var(--muted)]">
                <span>Sum of All Debits</span>
                <span className="text-[var(--ink)] font-semibold">
                  ₹{(audit?.totalDebits || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[var(--line)] flex justify-between items-center font-semibold">
                <span className="text-[var(--ink)]">Balance Delta (Δ)</span>
                <span className={isHealthy ? 'text-[var(--good)]' : 'text-[var(--bad)]'}>
                  ₹{(audit?.delta || 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-[12px] text-[var(--muted)] pt-0.5">
                <span>Merkle Hash Chain</span>
                <span className={`font-semibold ${audit?.isChainValid !== false ? 'text-[var(--good)]' : 'text-[var(--bad)]'}`}>
                  {audit?.isChainValid !== false ? 'VERIFIED INTACT' : 'TAMPER DETECTED'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-[14px] bg-[var(--accent-soft)] text-[var(--accent-text)] text-[12.5px] space-y-1">
              <div className="font-semibold">Σ(Credits) − Σ(Debits) ≡ ₹0.00</div>
              <p className="opacity-90 leading-relaxed">
                Every transaction generates equal and opposite debit and credit postings under serializable row-level locking.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAuditModal(false)}
              className="w-full h-[40px] rounded-[11px] bg-[var(--accent)] hover:bg-[var(--accent-hi)] text-white font-semibold text-[13.5px] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
