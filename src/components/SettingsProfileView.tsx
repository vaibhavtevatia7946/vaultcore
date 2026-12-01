'use client';

import React, { useState } from 'react';
import {
  User,
  ShieldCheck,
  Bell,
  Palette,
  Database,
  CheckCircle2,
  Sun,
  Moon,
  Download,
  RefreshCw,
  Lock,
  Volume2,
} from 'lucide-react';
import { InvariantAudit } from '@/lib/types';

export type SettingsSubTab = 'profile' | 'security' | 'notifications' | 'appearance' | 'data';

export interface OperatorProfile {
  fullName: string;
  role: string;
  email: string;
  phone: string;
  city: string;
  nodeId: string;
}

interface SettingsProfileViewProps {
  profile: OperatorProfile;
  onSaveProfile: (next: OperatorProfile) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  soundboxEnabled: boolean;
  onToggleSoundbox: (enabled: boolean) => void;
  audit: InvariantAudit | null;
  onExportCsv: () => void;
  onResetLedger: () => void;
  isResetting: boolean;
  initialSubTab?: SettingsSubTab;
}

export const SettingsProfileView: React.FC<SettingsProfileViewProps> = ({
  profile,
  onSaveProfile,
  theme,
  onToggleTheme,
  soundboxEnabled,
  onToggleSoundbox,
  audit,
  onExportCsv,
  onResetLedger,
  isResetting,
  initialSubTab = 'profile',
}) => {
  const [subTab, setSubTab] = useState<SettingsSubTab>(initialSubTab);
  const [draft, setDraft] = useState<OperatorProfile>(profile);
  const [savedToast, setSavedToast] = useState(false);

  const [alerts, setAlerts] = useState({
    txSettled: true,
    tamperWarning: true,
    holdExpiry: true,
    weeklyAuditDigest: false,
  });

  const initials = draft.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'VC';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const SUB_TABS: {
    id: SettingsSubTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: ShieldCheck },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'data', label: 'Data', icon: Database },
  ];

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Mintora Settings Sub-Tabs Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-[16px] bg-[var(--card)] shadow-[0_0_0_1px_var(--line)] w-fit">
        {SUB_TABS.map(({ id, label, icon: Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`h-[36px] px-3.5 rounded-[11px] flex items-center gap-2 text-[13px] font-semibold transition-all ${
                active
                  ? 'bg-[var(--accent)] text-white shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--card-2)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tab 1: Profile */}
      {subTab === 'profile' && (
        <div className="mintora-card p-6 space-y-6">
          {/* Profile Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
            <div className="flex items-center gap-4">
              <div className="w-[64px] h-[64px] rounded-full p-[2.5px] ring-2 ring-[var(--accent)] shrink-0 overflow-hidden">
                <img
                  src="/avatar.jpg"
                  alt={draft.fullName || initials}
                  className="w-full h-full rounded-full object-cover object-top"
                />
              </div>
              <div>
                <h2 className="text-[19px] font-bold text-[var(--ink)] tracking-tight">
                  {draft.fullName || 'Vault Operator'}
                </h2>
                <p className="text-[13px] text-[var(--muted)]">
                  {draft.role} · Node <span className="font-mono-num">{draft.nodeId}</span>
                </p>
                <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--good-soft)] text-[var(--good)] text-[11px] font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>RBI Sandbox Operator Verified</span>
                </div>
              </div>
            </div>

            {savedToast && (
              <div className="px-3.5 py-2 rounded-[11px] bg-[var(--good-soft)] text-[var(--good)] text-[12.5px] font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Profile saved</span>
              </div>
            )}
          </div>

          {/* 2-Column Profile Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1.5">
                  Operator role
                </label>
                <input
                  type="text"
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1.5">
                  Phone
                </label>
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] font-mono-num font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1.5">
                  City / Clearing Zone
                </label>
                <input
                  type="text"
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--ink-2)] mb-1.5">
                  Settlement Node ID
                </label>
                <input
                  type="text"
                  value={draft.nodeId}
                  onChange={(e) => setDraft({ ...draft, nodeId: e.target.value })}
                  className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[11px] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] font-mono font-medium focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="h-[40px] px-5 rounded-[11px] bg-[var(--accent)] hover:bg-[var(--accent-hi)] text-white text-[13.5px] font-semibold shadow-sm transition-colors"
              >
                Save profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sub-Tab 2: Security */}
      {subTab === 'security' && (
        <div className="mintora-card p-6 space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--ink)]">
              Ledger Security & Isolation Guardrails
            </h2>
            <p className="text-[12.5px] text-[var(--muted)]">
              Cryptographic integrity and concurrency controls active on this VaultCore instance
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-[14px] bg-[var(--card-2)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-semibold text-[var(--ink)] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[var(--accent-text)]" />
                  Transaction Isolation
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[var(--good-soft)] text-[var(--good)] text-[11px] font-semibold">
                  SERIALIZABLE
                </span>
              </div>
              <p className="text-[12px] text-[var(--muted)]">
                Deterministic Dijkstra lexicographical row locks prevent circular deadlocks.
              </p>
            </div>

            <div className="p-4 rounded-[14px] bg-[var(--card-2)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-semibold text-[var(--ink)] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-text)]" />
                  Merkle Chain Integrity
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    audit?.isChainValid !== false
                      ? 'bg-[var(--good-soft)] text-[var(--good)]'
                      : 'bg-[var(--bad-soft)] text-[var(--bad)]'
                  }`}
                >
                  {audit?.isChainValid !== false ? 'VERIFIED' : 'ALERT'}
                </span>
              </div>
              <p className="text-[12px] text-[var(--muted)]">
                SHA-256 hash links every double-entry posting to detect historical tampering.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Notifications */}
      {subTab === 'notifications' && (
        <div className="mintora-card p-6 space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--ink)]">
              Alert & Soundbox Preferences
            </h2>
            <p className="text-[12.5px] text-[var(--muted)]">
              Control real-time settlement notifications and UPI voice confirmations
            </p>
          </div>

          <div className="divide-y divide-[var(--line)]">
            <div className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                    UPI Soundbox Voice Feedback
                  </div>
                  <div className="text-[12px] text-[var(--muted)]">
                    Speak confirmation when QR payments settle
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleSoundbox(!soundboxEnabled)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                  soundboxEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--line-2)]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    soundboxEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {(
              [
                ['txSettled', 'Atomic Transfer Settled', 'Notify when debit/credit pair commits'],
                ['tamperWarning', 'Merkle Tamper Detection', 'High-priority alert on hash mismatch'],
                ['holdExpiry', 'Pre-Auth Hold Updates', 'Capture and void escrow status alerts'],
                ['weeklyAuditDigest', 'Daily Invariance Digest', 'Summary of total volume & delta'],
              ] as const
            ).map(([key, title, desc]) => (
              <div key={key} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[13.5px] font-semibold text-[var(--ink)]">{title}</div>
                  <div className="text-[12px] text-[var(--muted)]">{desc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setAlerts((prev) => ({ ...prev, [key]: !prev[key] }))}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                    alerts[key] ? 'bg-[var(--accent)]' : 'bg-[var(--line-2)]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      alerts[key] ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-Tab 4: Appearance */}
      {subTab === 'appearance' && (
        <div className="mintora-card p-6 space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--ink)]">
              Appearance & Theme
            </h2>
            <p className="text-[12.5px] text-[var(--muted)]">
              Switch between Mintora Mint Light and Deep Evergreen Dark surfaces
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => theme === 'dark' && onToggleTheme()}
              className={`p-4 rounded-[16px] text-left border transition-all flex items-center justify-between ${
                theme === 'light'
                  ? 'bg-[#dff0e6] text-[#10231c] border-[#137a5c] ring-2 ring-[#137a5c]'
                  : 'bg-[var(--card-2)] text-[var(--ink)] border-[var(--line)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Sun className="w-5 h-5 text-[#137a5c]" />
                <div>
                  <div className="text-[14px] font-semibold">Mintora Light</div>
                  <div className="text-[12px] opacity-75">Mint canvas with deep forest frame</div>
                </div>
              </div>
              {theme === 'light' && <CheckCircle2 className="w-5 h-5 text-[#137a5c]" />}
            </button>

            <button
              type="button"
              onClick={() => theme === 'light' && onToggleTheme()}
              className={`p-4 rounded-[16px] text-left border transition-all flex items-center justify-between ${
                theme === 'dark'
                  ? 'bg-[#0c1b16] text-[#eaf5ef] border-[#22a07b] ring-2 ring-[#22a07b]'
                  : 'bg-[var(--card-2)] text-[var(--ink)] border-[var(--line)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Moon className="w-5 h-5 text-[#22a07b]" />
                <div>
                  <div className="text-[14px] font-semibold">Evergreen Dark</div>
                  <div className="text-[12px] opacity-75">Low-glare dark emerald console</div>
                </div>
              </div>
              {theme === 'dark' && <CheckCircle2 className="w-5 h-5 text-[#22a07b]" />}
            </button>
          </div>
        </div>
      )}

      {/* Sub-Tab 5: Data */}
      {subTab === 'data' && (
        <div className="mintora-card p-6 space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--ink)]">
              Ledger Snapshot & Data Export
            </h2>
            <p className="text-[12.5px] text-[var(--muted)]">
              Download immutable audit records or reset the core banking engine to its genesis state
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExportCsv}
              className="h-[40px] px-4 rounded-[11px] bg-[var(--accent)] hover:bg-[var(--accent-hi)] text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Full Ledger CSV</span>
            </button>

            <button
              type="button"
              onClick={onResetLedger}
              disabled={isResetting}
              className="h-[40px] px-4 rounded-[11px] bg-[var(--bad-soft)] text-[var(--bad)] text-[13px] font-semibold inline-flex items-center gap-2 hover:brightness-95 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isResetting ? 'animate-spin' : ''}`} />
              <span>{isResetting ? 'Resetting...' : 'Reset to Genesis Snapshot'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
