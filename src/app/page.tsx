'use client';

import React, { useState, useEffect } from 'react';
import { Account, Transaction, LedgerEntry, InvariantAudit, TwoPhaseHold } from '@/lib/types';
import { Navbar } from '../components/Navbar';
import { WalletCards } from '../components/WalletCards';
import { TransferModal } from '../components/TransferModal';
import { LiveLedgerStream } from '../components/LiveLedgerStream';
import { ConcurrencyStressTester } from '../components/ConcurrencyStressTester';
import { ArchitectureViewer } from '../components/ArchitectureViewer';
import { MerkleChainExplorer } from '../components/MerkleChainExplorer';
import { LedgerOverviewChart } from '../components/LedgerOverviewChart';
import { ArrowDownToLine, CalendarDays, CreditCard, Landmark, Plus, QrCode, ReceiptText, Send, ShieldCheck, Sparkles, Terminal } from 'lucide-react';

export default function Home() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [activeHolds, setActiveHolds] = useState<TwoPhaseHold[]>([]);
  const [audit, setAudit] = useState<InvariantAudit | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'stress-test' | 'blockchain' | 'architecture'>('dashboard');

  const [selectedSourceId, setSelectedSourceId] = useState<string>('');
  const [selectedDestId, setSelectedDestId] = useState<string>('');

  useEffect(() => {
    try {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');
    } catch (_) {}
  }, []);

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
        setAccounts(data.accounts || []);
        setTransactions(data.transactions || []);
        setLedgerEntries(data.ledgerEntries || []);
        setActiveHolds(data.activeHolds || []);
        setAudit(data.audit || null);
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

  const totalLiquidity = accounts.reduce((acc, a) => acc + a.balance, 0);
  const totalHeld = accounts.reduce((acc, a) => acc + (a.heldBalance || 0), 0);
  const ledgerCredits = ledgerEntries.filter((entry) => entry.type === 'CREDIT').reduce((sum, entry) => sum + entry.amount, 0);
  const ledgerDebits = ledgerEntries.filter((entry) => entry.type === 'DEBIT').reduce((sum, entry) => sum + entry.amount, 0);
  const isHealthy = audit?.isBalanced && audit?.isChainValid !== false;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-app)] flex flex-col items-center justify-center space-y-2">
        <div className="w-6 h-6 border-2 border-slate-300 dark:border-zinc-700 border-t-emerald-600 rounded-full animate-spin" />
        <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">Loading ledger state...</span>
      </div>
    );
  }

  return (
    <div className="mintora-app-root h-[calc(100dvh-24px)] w-[calc(100%-24px)] mx-auto my-3 overflow-hidden rounded-[34px] bg-[#dff0e6] dark:bg-[#101914] text-slate-900 dark:text-zinc-100 flex flex-col transition-colors duration-200">
      {/* Top Navbar */}
      <Navbar
        audit={audit}
        onReset={handleReset}
        isResetting={isResetting}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mintora-shell mintora-scroll-region flex-1 min-h-0 overflow-y-auto overscroll-contain max-w-[1640px] w-full mx-auto px-[22px] py-[10px] pb-[22px] space-y-4">
        <section className="dashboard-enter mt-[6px] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 px-1 pb-1">
          <div>
            <div className="dashboard-kicker flex items-center gap-2 mb-2">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>VaultCore · Personal ledger</span>
            </div>
            <h1 className="text-[clamp(28px,2.6vw,38px)] leading-[1.04] font-semibold tracking-[-0.025em] text-slate-900 dark:text-zinc-100">
              Good morning, Vault operator
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">
              {accounts.length} active accounts · <strong className="font-semibold text-slate-800 dark:text-zinc-200">₹{totalLiquidity.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong> total ledger balance · <span className={isHealthy ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}>{isHealthy ? 'Integrity verified' : 'Review required'}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a href="#ledger-stream" className="mintora-secondary"><ArrowDownToLine className="w-4 h-4" /> Ledger</a>
            <a href="#payment-transfer" className="mintora-action">
              <Plus className="w-4 h-4" />
              New
            </a>
          </div>
        </section>

        {/* Tab 1: Accounts Dashboard */}
        {activeTab === 'dashboard' && (
          <div key={activeTab} className="dashboard-panel-enter space-y-6">
            <div className="mintora-dashboard-grid">
              <div className="mintora-left-column">
                <section className="fintech-card balance-card">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total balance</span>
                    <span className="balance-icon"><CreditCard className="w-5 h-5" /></span>
                  </div>
                  <div className="balance-amount mt-2 leading-none font-semibold tracking-tight">₹{totalLiquidity.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300"><ShieldCheck className="w-4 h-4" />{isHealthy ? 'Balanced and verified' : 'Ledger review needed'}<span className="text-slate-500 dark:text-zinc-400">· {accounts.length} accounts</span></div>
                </section>

                <section className="vault-card">
                  <div className="flex justify-between items-start"><span className="text-sm font-medium text-white/90">Vault account</span><span className="text-white/60"><Sparkles className="w-5 h-5" /></span></div>
                  <div className="mt-12 font-mono tracking-[0.18em] text-lg text-white">•••• •••• {accounts[0]?.accountNumber?.slice(-4) || '0000'}</div>
                  <div className="mt-7 flex justify-between items-end"><div><div className="text-[10px] uppercase tracking-wider text-white/55">Available balance</div><div className="mt-1 text-sm font-semibold text-white">₹{(accounts[0]?.balance ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div></div><span className="vault-card-mark">VC</span></div>
                </section>

                <section className="fintech-card p-5">
                  <div className="flex items-center justify-between mb-3"><h2 className="text-base font-semibold">Accounts</h2><a href="#all-accounts" className="text-xs text-emerald-800 dark:text-emerald-300">View all →</a></div>
                  <div className="divide-y divide-emerald-900/10 dark:divide-white/10">
                    {accounts.slice(0, 3).map((account, index) => <button key={account.id} onClick={() => { setSelectedSourceId(account.id); document.getElementById('payment-transfer')?.scrollIntoView({ behavior: 'smooth' }); }} className="w-full py-3 flex items-center gap-3 text-left">
                      <span className={`account-bubble account-bubble-${index}`}><Landmark className="w-4 h-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{account.name}</span><span className="block text-xs text-slate-500 dark:text-zinc-400">•••• {account.accountNumber.slice(-4)}</span></span><span className="text-sm font-semibold font-mono-num">₹{account.balance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </button>)}
                    {accounts.length === 0 && <p className="py-4 text-sm text-slate-500">No accounts available.</p>}
                  </div>
                </section>
              </div>

              <div className="mintora-center-column">
                <LedgerOverviewChart transactions={transactions} />
                <section className="fintech-card p-5">
                  <div className="flex items-center justify-between mb-2"><h2 className="text-base font-semibold">Recent transactions</h2><button onClick={() => document.getElementById('ledger-stream')?.scrollIntoView({ behavior: 'smooth' })} className="text-xs text-emerald-800 dark:text-emerald-300">View ledger →</button></div>
                  <div className="divide-y divide-emerald-900/10 dark:divide-white/10">
                    {transactions.slice(0, 4).map((transaction) => <div key={transaction.id} className="py-3 flex items-center gap-3"><span className="transaction-bubble"><Send className="w-4 h-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{transaction.description || `Transfer to ${transaction.destinationAccountName}`}</span><span className="block text-xs text-slate-500 dark:text-zinc-400">{new Date(transaction.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {transaction.status}</span></span><span className={`text-sm font-semibold font-mono-num ${transaction.status === 'COMPLETED' || transaction.status === 'CAPTURED' ? 'text-rose-700 dark:text-rose-300' : ''}`}>− ₹{transaction.amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span></div>)}
                    {transactions.length === 0 && <p className="py-5 text-sm text-slate-500">Your completed and pending transfers will appear here.</p>}
                  </div>
                </section>
              </div>

              <aside className="mintora-right-column">
                <section className="quick-actions-card">
                  <div className="flex items-center justify-between"><h2 className="text-base font-semibold text-white">Quick actions</h2><span className="quick-plus"><Plus className="w-5 h-5" /></span></div>
                  <div className="grid grid-cols-4 gap-2 mt-5">
                    <a href="#payment-transfer" className="quick-action"><span className="quick-icon quick-icon-mint"><Send /></span><span>Send</span></a>
                    <a href="#all-accounts" className="quick-action"><span className="quick-icon quick-icon-blue"><Landmark /></span><span>Accounts</span></a>
                    <a href="#all-accounts" className="quick-action"><span className="quick-icon quick-icon-yellow"><QrCode /></span><span>QR pay</span></a>
                    <button onClick={() => setActiveTab('stress-test')} className="quick-action"><span className="quick-icon quick-icon-coral"><Terminal /></span><span>Stress test</span></button>
                  </div>
                </section>

                <section className="fintech-card p-5">
                  <div className="flex items-center justify-between"><h2 className="text-base font-semibold">Ledger breakdown</h2><span className="text-xs text-slate-500">All time</span></div>
                  <div className="ledger-breakdown-content mt-5">
                    <div className="ledger-donut" style={{ '--credit-share': `${(ledgerCredits / Math.max(ledgerCredits + ledgerDebits, 1)) * 100}%` } as React.CSSProperties}><div><strong>{audit?.totalLedgerEntries ?? 0}</strong><span>entries</span></div></div>
                    <div className="space-y-3 text-sm flex-1"><div className="flex items-center gap-2"><i className="legend-dot bg-emerald-700" /><span className="flex-1">Credits</span><strong>₹{ledgerCredits.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong></div><div className="flex items-center gap-2"><i className="legend-dot bg-blue-600" /><span className="flex-1">Debits</span><strong>₹{ledgerDebits.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong></div><div className="flex items-center gap-2"><i className={`legend-dot ${isHealthy ? 'bg-emerald-700' : 'bg-rose-500'}`} /><span className="flex-1">Audit</span><strong>{isHealthy ? 'Balanced' : 'Review'}</strong></div></div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-emerald-900/10 dark:border-white/10 flex justify-between text-xs text-slate-500"><span>{audit?.totalTransactions ?? 0} transfers</span><span>{totalHeld ? `₹${totalHeld.toLocaleString('en-IN')} on hold` : 'No active holds'}</span></div>
                </section>

                <section className="fintech-card p-5">
                  <div className="flex items-center justify-between mb-3"><h2 className="text-base font-semibold">Recent activity</h2><span className="text-xs text-emerald-800 dark:text-emerald-300">Live</span></div>
                  <div className="space-y-3">{ledgerEntries.slice(0, 3).map((entry) => <div key={entry.id} className="flex gap-3 items-center"><span className="activity-bubble"><ReceiptText className="w-4 h-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{entry.type === 'DEBIT' ? 'Transfer sent' : 'Transfer received'} · {entry.accountName}</span><span className="block text-xs text-slate-500">{new Date(entry.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></span><strong className="text-xs font-mono-num">₹{entry.amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong></div>)}{ledgerEntries.length === 0 && <p className="text-sm text-slate-500">Ledger updates will appear here.</p>}</div>
                </section>
              </aside>
            </div>

            <section aria-label="Ledger engine status" className="grid grid-cols-2 xl:grid-cols-4 gap-3">
              <div className="engine-stat"><span>Audit invariance</span><strong className={isHealthy ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600'}>{isHealthy ? 'Balanced' : 'Drift alert'}</strong><small>Delta ₹{audit?.delta ?? 0}{totalHeld > 0 ? ` · ₹${totalHeld} held` : ''}</small></div>
              <div className="engine-stat"><span>Ledger postings</span><strong>{audit?.totalLedgerEntries ?? 0}</strong><small>{audit?.totalTransactions ?? 0} transactions</small></div>
              <div className="engine-stat"><span>Isolation</span><strong className="text-emerald-700 dark:text-emerald-300">Serializable</strong><small>Ordered row locks</small></div>
              <div className="engine-stat"><span>Chain integrity</span><strong className={audit?.isChainValid === false ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-300'}>{audit?.isChainValid === false ? 'Compromised' : 'SHA-256 verified'}</strong><small>Append-only Merkle ledger</small></div>
            </section>

            <section id="all-accounts" className="scroll-mt-24 pt-2"><div className="mb-4"><h2 className="text-xl font-semibold">Your VaultCore accounts</h2><p className="text-sm text-slate-600 dark:text-zinc-400">Balances, receive QR codes, holds, and transfer shortcuts.</p></div>
            <WalletCards
              accounts={accounts}
              onSelectTransfer={handleSelectTransfer}
              selectedSourceId={selectedSourceId}
              onRefresh={fetchData}
            />
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div id="payment-transfer" className="lg:col-span-5 scroll-mt-24">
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

              <div id="ledger-stream" className="lg:col-span-7 scroll-mt-24">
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

        {/* Tab 2: Concurrency Stress Tester */}
        {activeTab === 'stress-test' && (
          <div key={activeTab} className="dashboard-panel-enter">
            <ConcurrencyStressTester
              onSimulationFinished={fetchData}
              audit={audit}
              accounts={accounts}
            />
          </div>
        )}

        {/* Tab 3: Merkle Blockchain Explorer */}
        {activeTab === 'blockchain' && (
          <div key={activeTab} className="dashboard-panel-enter">
            <MerkleChainExplorer
              entries={ledgerEntries}
              audit={audit}
              onRefresh={fetchData}
            />
          </div>
        )}

        {/* Tab 4: Architecture & Spec */}
        {activeTab === 'architecture' && (
          <div key={activeTab} className="dashboard-panel-enter">
            <ArchitectureViewer />
          </div>
        )}
        {/* Minimal Footer */}
        <footer className="border-t border-white/10 dark:border-zinc-800 py-5 bg-[#10251d] text-xs text-white/65 dark:text-zinc-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-white dark:text-zinc-300">VaultCore</span>
              <span>•</span>
              <span>ACID Core Banking Concurrency Engine</span>
            </div>
            <div className="font-mono text-[11px] text-slate-400 dark:text-zinc-500">
              Dijkstra Resource Ordering • NPCI RRN Idempotency • SHA-256 Merkle Chain
            </div>
          </div>
        </footer>
      </main>

      <aside className="mintora-bottom-dock" aria-label="At a glance">
        <div className="dock-notch dock-notch--left">
          <a href="#all-accounts" className="dock-item"><span className="dock-icon"><Landmark className="w-5 h-5" /></span><span><strong>{accounts.length} active accounts</strong><small>₹{totalLiquidity.toLocaleString('en-IN', { maximumFractionDigits: 0 })} total balance</small></span><span className="dock-arrow">→</span></a>
        </div>
        <div className="dock-notch">
          <a href="#ledger-stream" className="dock-item"><span className="dock-icon"><ReceiptText className="w-5 h-5" /></span><span><strong>{audit?.totalLedgerEntries ?? 0} ledger postings</strong><small>{audit?.totalTransactions ?? 0} settled transfers</small></span><span className="dock-arrow">→</span></a>
        </div>
        <div className="dock-notch dock-notch--right">
          <button onClick={() => setActiveTab('blockchain')} className="dock-item"><span className="dock-icon"><ShieldCheck className="w-5 h-5" /></span><span><strong>{audit?.isChainValid === false ? 'Chain check needed' : 'Chain verified'}</strong><small>{audit?.isChainValid === false ? 'Open Merkle explorer' : 'SHA-256 Merkle ledger'}</small></span><span className="dock-arrow">→</span></button>
        </div>
      </aside>

    </div>
  );
}
