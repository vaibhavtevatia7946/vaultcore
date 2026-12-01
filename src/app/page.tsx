'use client';

import React, { useState, useEffect } from 'react';
import {
  Account,
  Transaction,
  LedgerEntry,
  InvariantAudit,
  TwoPhaseHold,
} from '@/lib/types';
import { Navbar, VaultTab } from '../components/Navbar';
import { BottomDock } from '../components/BottomDock';
import { OverviewDashboard } from '../components/OverviewDashboard';
import { WalletCards } from '../components/WalletCards';
import { TransferModal } from '../components/TransferModal';
import { LiveLedgerStream } from '../components/LiveLedgerStream';
import { ConcurrencyStressTester } from '../components/ConcurrencyStressTester';
import { ArchitectureViewer } from '../components/ArchitectureViewer';
import { MerkleChainExplorer } from '../components/MerkleChainExplorer';
import { UpiQrModal } from '../components/UpiQrModal';
import {
  SettingsProfileView,
  OperatorProfile,
  SettingsSubTab,
} from '../components/SettingsProfileView';
import { Download, Plus } from 'lucide-react';

const DEFAULT_PROFILE: OperatorProfile = {
  fullName: 'Vaibhav Tevatia',
  role: 'Core Banking Operator',
  email: 'vaibhav@vaultcore.in',
  phone: '+91 98110 44210',
  city: 'Bengaluru, IN',
  nodeId: 'VC-BLR-01',
};

export default function Home() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [activeHolds, setActiveHolds] = useState<TwoPhaseHold[]>([]);
  const [audit, setAudit] = useState<InvariantAudit | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<VaultTab>('dashboard');

  const [selectedSourceId, setSelectedSourceId] = useState<string>('');
  const [selectedDestId, setSelectedDestId] = useState<string>('');

  const [profile, setProfile] = useState<OperatorProfile>(DEFAULT_PROFILE);
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>('profile');
  const [soundboxEnabled, setSoundboxEnabled] = useState<boolean>(true);

  // Quick-action modals from Overview
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferModalMode, setTransferModalMode] = useState<'INSTANT' | 'TWOPHASE'>('INSTANT');
  const [qrModalAccount, setQrModalAccount] = useState<Account | null>(null);

  useEffect(() => {
    try {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');
      const savedProfile = localStorage.getItem('vaultcore-profile');
      if (savedProfile) {
        setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(savedProfile) });
      }
      const savedSoundbox = localStorage.getItem('vaultcore-soundbox');
      if (savedSoundbox !== null) {
        setSoundboxEnabled(savedSoundbox === 'true');
      }
    } catch (_) {}
  }, []);

  const handleSaveProfile = (next: OperatorProfile) => {
    setProfile(next);
    try {
      localStorage.setItem('vaultcore-profile', JSON.stringify(next));
    } catch (_) {}
  };

  const handleToggleSoundbox = (enabled: boolean) => {
    setSoundboxEnabled(enabled);
    try {
      localStorage.setItem('vaultcore-soundbox', String(enabled));
    } catch (_) {}
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
      try {
        localStorage.setItem('vaultcore-theme', 'dark');
      } catch (_) {}
    } else {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.setItem('vaultcore-theme', 'light');
      } catch (_) {}
    }
  };

  const fetchData = async () => {
    try {
      const res = await fetch('/api/accounts');
      if (res.ok) {
        const data = await res.json();
        const loadedAccounts: Account[] = data.accounts || [];
        setAccounts(loadedAccounts);
        setTransactions(data.transactions || []);
        setLedgerEntries(data.ledgerEntries || []);
        setActiveHolds(data.activeHolds || []);
        setAudit(data.audit || null);

        if (!selectedSourceId && loadedAccounts.length > 0) {
          setSelectedSourceId(loadedAccounts[0].id);
        }
        if (!selectedDestId && loadedAccounts.length > 1) {
          setSelectedDestId(loadedAccounts[1].id);
        }
      }
    } catch (err) {
      console.error('Failed to load ledger state', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReset = async () => {
    setIsResetting(true);
    try {
      await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' }),
      });
      await fetchData();
    } catch (err) {
      console.error('Reset failed', err);
    } finally {
      setIsResetting(false);
    }
  };

  const handleSelectTransfer = (sourceId: string, destId?: string) => {
    if (sourceId) setSelectedSourceId(sourceId);
    if (destId) setSelectedDestId(destId);
  };

  const handleOpenTransferModal = (
    mode: 'INSTANT' | 'TWOPHASE' = 'INSTANT',
    sourceId?: string
  ) => {
    setTransferModalMode(mode);
    if (sourceId) setSelectedSourceId(sourceId);
    setTransferModalOpen(true);
  };

  const exportStatementCsv = () => {
    if (ledgerEntries.length === 0) return;
    const headers = [
      'Entry ID',
      'Transaction ID',
      'Account Name',
      'VPA',
      'Type',
      'Amount (INR)',
      'Balance After (INR)',
      'SHA256 Hash',
      'Timestamp',
    ];
    const rows = ledgerEntries.map((e) => [
      e.id,
      e.transactionId,
      `"${e.accountName}"`,
      `"${e.vpa || ''}"`,
      e.type,
      e.amount.toFixed(2),
      e.balanceAfter.toFixed(2),
      e.hash,
      e.createdAt,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `vaultcore_statement_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalLiquidity = accounts.reduce((acc, a) => acc + a.balance, 0);
  const isHealthy = audit?.isBalanced && audit?.isChainValid !== false;

  const formattedToday = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const operatorFirstName = profile.fullName.split(' ')[0] || 'Operator';
  const operatorInitials =
    profile.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'VC';

  if (isLoading) {
    return (
      <div className="mintora-app flex items-center justify-center">
        <div className="mintora-frame w-full items-center justify-center gap-3">
          <div className="w-7 h-7 border-[2.5px] border-[var(--line-2)] border-t-[var(--accent)] rounded-full animate-spin" />
          <span className="text-[13px] font-semibold text-[var(--muted)]">
            Synchronizing VaultCore ledger...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="mintora-app">
      <div className="mintora-frame">
        {/* Top Header + Curved Notch */}
        <Navbar
          audit={audit}
          onReset={handleReset}
          isResetting={isResetting}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          operatorInitials={operatorInitials}
          operatorName={profile.fullName}
          onOpenProfile={() => {
            setSettingsSubTab('profile');
            setActiveTab('settings');
          }}
        />

        {/* Scrollable Content Region */}
        <main className="flex-1 overflow-y-auto mintora-scroll">
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-[22px] pt-1 pb-7 space-y-4">
            {/* Mintora Greeting / Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-0.5 pt-1">
              <div>
                <h1 className="text-[26px] sm:text-[31px] font-semibold tracking-[-0.025em] leading-[1.08] text-[var(--ink)]">
                  {activeTab === 'dashboard' && `Good morning, ${operatorFirstName}`}
                  {activeTab === 'accounts' && 'Accounts & Wallets'}
                  {activeTab === 'ledger' && 'Double-Entry Ledger'}
                  {activeTab === 'stress-test' && 'Concurrency Stress Lab'}
                  {activeTab === 'blockchain' && 'SHA-256 Merkle Chain'}
                  {activeTab === 'architecture' && 'Architecture & Spec'}
                  {activeTab === 'settings' && 'Settings & Profile'}
                </h1>
                <p className="text-[13.5px] text-[var(--muted)] mt-1">
                  {formattedToday} ·{' '}
                  <span className="font-semibold text-[var(--ink-2)] font-mono-num">
                    ₹{totalLiquidity.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>{' '}
                  {isHealthy
                    ? `across ${accounts.length} core entities · integrity verified.`
                    : 'integrity check flagged — inspect Merkle chain.'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={exportStatementCsv}
                  className="h-[40px] px-4 rounded-[11px] bg-[var(--card)] shadow-[0_0_0_1px_var(--line)] hover:bg-[var(--card-2)] text-[var(--ink)] text-[13.5px] font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Statement</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenTransferModal('INSTANT', selectedSourceId)}
                  className="h-[40px] px-4 rounded-[11px] bg-[var(--accent)] hover:bg-[var(--accent-hi)] text-white text-[13.5px] font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4 stroke-[2.4]" />
                  <span>New</span>
                </button>
              </div>
            </div>

            {/* Tab 1: Exact Mintora 3-Column Bento Overview */}
            {activeTab === 'dashboard' && (
              <OverviewDashboard
                accounts={accounts}
                transactions={transactions}
                ledgerEntries={ledgerEntries}
                activeHolds={activeHolds}
                audit={audit}
                selectedAccountId={selectedSourceId}
                onSelectAccount={setSelectedSourceId}
                onOpenTransferModal={handleOpenTransferModal}
                onOpenQrModal={(acc) => setQrModalAccount(acc)}
                onNavigate={setActiveTab}
              />
            )}

            {/* Tab 2: Accounts & Inline Transfer Workbench */}
            {activeTab === 'accounts' && (
              <div className="space-y-5">
                <WalletCards
                  accounts={accounts}
                  onSelectTransfer={(src, dst) => {
                    handleSelectTransfer(src, dst);
                  }}
                  selectedSourceId={selectedSourceId}
                  onRefresh={fetchData}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-5">
                    <TransferModal
                      accounts={accounts}
                      activeHolds={activeHolds}
                      sourceId={selectedSourceId}
                      destId={selectedDestId}
                      setSourceId={setSelectedSourceId}
                      setDestId={setSelectedDestId}
                      onTransferSuccess={fetchData}
                    />
                  </div>
                  <div className="lg:col-span-7">
                    <LiveLedgerStream
                      entries={ledgerEntries}
                      transactions={transactions}
                      audit={audit}
                      onRefresh={fetchData}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Full Ledger */}
            {activeTab === 'ledger' && (
              <LiveLedgerStream
                entries={ledgerEntries}
                transactions={transactions}
                audit={audit}
                onRefresh={fetchData}
              />
            )}

            {/* Tab 4: Concurrency Stress Lab */}
            {activeTab === 'stress-test' && (
              <ConcurrencyStressTester
                onSimulationFinished={fetchData}
                audit={audit}
                accounts={accounts}
              />
            )}

            {/* Tab 5: Merkle Chain */}
            {activeTab === 'blockchain' && (
              <MerkleChainExplorer
                entries={ledgerEntries}
                audit={audit}
                onRefresh={fetchData}
              />
            )}

            {/* Tab 6: Settings & Profile */}
            {activeTab === 'settings' && (
              <SettingsProfileView
                profile={profile}
                onSaveProfile={handleSaveProfile}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                soundboxEnabled={soundboxEnabled}
                onToggleSoundbox={handleToggleSoundbox}
                audit={audit}
                onExportCsv={exportStatementCsv}
                onResetLedger={handleReset}
                isResetting={isResetting}
                initialSubTab={settingsSubTab}
              />
            )}

            {/* Architecture Spec (via ? tool icon) */}
            {activeTab === 'architecture' && <ArchitectureViewer />}
          </div>
        </main>

        {/* Bottom 3-Card Notched Floating Dock */}
        <BottomDock
          accountsCount={accounts.length}
          totalLiquidity={totalLiquidity}
          audit={audit}
          onNavigate={setActiveTab}
        />
      </div>

      {/* Quick Transfer Modal (triggered from + New or Quick Actions) */}
      {transferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
          <div className="max-w-lg w-full animate-fade-in-modal">
            <TransferModal
              accounts={accounts}
              activeHolds={activeHolds}
              sourceId={selectedSourceId}
              destId={selectedDestId}
              setSourceId={setSelectedSourceId}
              setDestId={setSelectedDestId}
              defaultMode={transferModalMode}
              onClose={() => setTransferModalOpen(false)}
              onTransferSuccess={() => {
                fetchData();
              }}
            />
          </div>
        </div>
      )}

      {/* Quick UPI QR Soundbox Modal */}
      {qrModalAccount && (
        <UpiQrModal
          account={qrModalAccount}
          allAccounts={accounts}
          isOpen={Boolean(qrModalAccount)}
          onClose={() => setQrModalAccount(null)}
          onPaymentComplete={() => {
            fetchData();
            setQrModalAccount(null);
          }}
        />
      )}
    </div>
  );
}
