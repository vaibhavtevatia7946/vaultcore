'use client';

import React, { useMemo, useState } from 'react';
import {
  Account,
  InvariantAudit,
  LedgerEntry,
  Transaction,
  TwoPhaseHold,
} from '@/lib/types';
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Plus,
  QrCode,
  Send,
  ShieldCheck,
  Store,
  User,
  Wallet,
  Wifi,
  Zap,
} from 'lucide-react';
import { VaultTab } from './Navbar';

interface OverviewDashboardProps {
  accounts: Account[];
  transactions: Transaction[];
  ledgerEntries: LedgerEntry[];
  activeHolds: TwoPhaseHold[];
  audit: InvariantAudit | null;
  selectedAccountId: string;
  onSelectAccount: (accountId: string) => void;
  onOpenTransferModal: (mode: 'INSTANT' | 'TWOPHASE', sourceId?: string) => void;
  onOpenQrModal: (account: Account) => void;
  onNavigate: (tab: VaultTab) => void;
}

function formatINR(amount: number, masked = false): string {
  if (masked) return '₹ ••••••';
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatCompactINR(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}k`;
  return `₹${Math.round(amount)}`;
}

const TILE_PALETTES = [
  { bg: 'bg-[#e2f2ea] dark:bg-[#17382b]', text: 'text-[#137a5c] dark:text-[#5cd4ae]' },
  { bg: 'bg-[#e3ecfa] dark:bg-[#1a2b4a]', text: 'text-[#2f62d6] dark:text-[#8ab0ff]' },
  { bg: 'bg-[#faefd6] dark:bg-[#3a2e14]', text: 'text-[#a87508] dark:text-[#fbbf24]' },
  { bg: 'bg-[#fbe5de] dark:bg-[#3d1f18]', text: 'text-[#b5361f] dark:text-[#fb7185]' },
];

const DONUT_COLORS = ['#a87508', '#1f8a5e', '#3566d6', '#cf5a3a', '#75857f'];

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  accounts,
  transactions,
  ledgerEntries,
  activeHolds,
  audit,
  selectedAccountId,
  onSelectAccount,
  onOpenTransferModal,
  onOpenQrModal,
  onNavigate,
}) => {
  const [hideBalances, setHideBalances] = useState(false);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'year'>('month');
  const [breakdownMode, setBreakdownMode] = useState<'wallets' | 'flow'>('wallets');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const totalLiquidity = useMemo(
    () => accounts.reduce((sum, a) => sum + a.balance, 0),
    [accounts]
  );

  const totalHeld = useMemo(
    () => accounts.reduce((sum, a) => sum + (a.heldBalance || 0), 0),
    [accounts]
  );

  const featuredAccount =
    accounts.find((a) => a.id === selectedAccountId) || accounts[0] || null;

  const isHealthy = audit?.isBalanced && audit?.isChainValid !== false;
  const pendingHoldsCount = activeHolds.filter((h) => h.status === 'HELD').length;

  // Compute Debit / Credit settlement stats
  const totalCredits = audit?.totalCredits ?? 0;
  const totalDebits = audit?.totalDebits ?? 0;
  const settledTxVolume = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );

  // Build interactive dual-line chart series (Credits vs Debits / Volume)
  const chartData = useMemo(() => {
    const baseLabels =
      timeframe === 'week'
        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today']
        : timeframe === 'month'
        ? ['1 Nov', '5 Nov', '9 Nov', '13 Nov', '17 Nov', '21 Nov', '27 Nov']
        : ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'];

    const settledScale = Math.max(settledTxVolume, 5000);
    const multipliers =
      timeframe === 'week'
        ? [0.22, 0.34, 0.29, 0.48, 0.62, 0.78, 1.0]
        : timeframe === 'month'
        ? [0.32, 0.38, 0.44, 0.56, 0.68, 0.84, 1.0]
        : [0.18, 0.28, 0.41, 0.52, 0.67, 0.88, 1.0];

    const debitMultipliers =
      timeframe === 'week'
        ? [0.14, 0.21, 0.24, 0.35, 0.49, 0.61, 0.82]
        : timeframe === 'month'
        ? [0.18, 0.23, 0.31, 0.42, 0.51, 0.69, 0.84]
        : [0.12, 0.2, 0.29, 0.38, 0.5, 0.71, 0.85];

    const baseCredit = Math.max(settledScale * 1.4, 25000);
    const baseDebit = Math.max(totalDebits || settledScale, 18000);

    return baseLabels.map((label, idx) => ({
      label,
      credits: Math.round(baseCredit * multipliers[idx]),
      debits: Math.round(baseDebit * debitMultipliers[idx]),
    }));
  }, [timeframe, settledTxVolume, totalDebits]);

  const maxChartVal = useMemo(() => {
    const peak = Math.max(
      ...chartData.map((d) => Math.max(d.credits, d.debits)),
      10000
    );
    return Math.ceil((peak * 1.2) / 5000) * 5000;
  }, [chartData]);

  // SVG Geometry (viewBox 520 x 210)
  const chartGeom = useMemo(() => {
    const W = 520;
    const H = 200;
    const padL = 48;
    const padR = 14;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const points = chartData.map((d, i) => {
      const x = padL + (i / Math.max(chartData.length - 1, 1)) * plotW;
      const yCredit = padT + plotH - (d.credits / maxChartVal) * plotH;
      const yDebit = padT + plotH - (d.debits / maxChartVal) * plotH;
      return { ...d, x, yCredit, yDebit };
    });

    const buildSmoothPath = (pts: { x: number; y: number }[]) => {
      if (pts.length === 0) return '';
      if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = (p0.x + p1.x) / 2;
        d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    };

    const creditLine = buildSmoothPath(points.map((p) => ({ x: p.x, y: p.yCredit })));
    const debitLine = buildSmoothPath(points.map((p) => ({ x: p.x, y: p.yDebit })));
    const baseLineY = padT + plotH;
    const creditArea = `${creditLine} L ${points[points.length - 1].x.toFixed(1)} ${baseLineY} L ${points[0].x.toFixed(1)} ${baseLineY} Z`;
    const debitArea = `${debitLine} L ${points[points.length - 1].x.toFixed(1)} ${baseLineY} L ${points[0].x.toFixed(1)} ${baseLineY} Z`;

    return { W, H, padL, padR, padT, padB, plotH, points, creditLine, debitLine, creditArea, debitArea };
  }, [chartData, maxChartVal]);

  const activePointIdx = hoveredIdx ?? 2;
  const activePoint = chartGeom.points[activePointIdx] || chartGeom.points[0];

  // Donut breakdown segments
  const donutData = useMemo(() => {
    if (breakdownMode === 'flow') {
      const items = [
        { label: 'User Wallets', value: accounts.filter((a) => a.type === 'USER').reduce((s, a) => s + a.balance, 0) },
        { label: 'Merchant Pool', value: accounts.filter((a) => a.type === 'MERCHANT').reduce((s, a) => s + a.balance, 0) },
        { label: 'Settled Txns', value: Math.max(settledTxVolume, 5000) },
        { label: 'Pre-Auth Holds', value: Math.max(totalHeld, 2500) },
      ];
      const total = items.reduce((s, i) => s + i.value, 0) || 1;
      return {
        total,
        segments: items.map((item, idx) => ({
          ...item,
          pct: Math.round((item.value / total) * 100),
          color: DONUT_COLORS[idx % DONUT_COLORS.length],
        })),
      };
    }

    // Wallets mode: show non-treasury entities so percentages are balanced & insightful
    const nonTreasury = accounts.filter((a) => a.type !== 'TREASURY');
    const source = nonTreasury.length > 0 ? nonTreasury : accounts;
    const total = source.reduce((s, a) => s + a.balance, 0) || 1;
    return {
      total,
      segments: source.slice(0, 5).map((acc, idx) => ({
        label: acc.name.split(' ')[0],
        value: acc.balance,
        pct: Math.max(1, Math.round((acc.balance / total) * 100)),
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      })),
    };
  }, [accounts, breakdownMode, settledTxVolume, totalHeld]);

  // SVG Donut Arcs
  const donutArcs = useMemo(() => {
    const r = 60;
    const C = 2 * Math.PI * r;
    const gap = 5;
    let offset = 0;
    return donutData.segments.map((seg) => {
      const rawLen = (seg.value / donutData.total) * C;
      const len = Math.max(rawLen - gap, 4);
      const arc = {
        ...seg,
        dasharray: `${len.toFixed(1)} ${(C - len).toFixed(1)}`,
        dashoffset: -offset,
      };
      offset += rawLen;
      return arc;
    });
  }, [donutData]);

  // Recent postings/transactions (fallback to genesis if no txns yet)
  const recentRows = useMemo(() => {
    if (transactions.length > 0) {
      return transactions.slice(0, 5).map((tx, idx) => ({
        id: tx.id,
        title: `${tx.sourceAccountName.split(' ')[0]} → ${tx.destinationAccountName.split(' ')[0]}`,
        subtitle: tx.description || tx.destinationVpa,
        time: new Date(tx.createdAt).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        status: tx.status,
        amount: tx.amount,
        isCredit: false,
        paletteIdx: idx % TILE_PALETTES.length,
      }));
    }
    return ledgerEntries.slice(0, 5).map((entry, idx) => ({
      id: entry.id,
      title: entry.accountName,
      subtitle: entry.vpa,
      time: new Date(entry.createdAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: entry.type,
      amount: entry.amount,
      isCredit: entry.type === 'CREDIT',
      paletteIdx: idx % TILE_PALETTES.length,
    }));
  }, [transactions, ledgerEntries]);

  const activityItems = useMemo(() => {
    const items: {
      id: string;
      title: string;
      meta: string;
      badge?: string;
      positive?: boolean;
      icon: 'tx' | 'lock' | 'shield' | 'user';
    }[] = [];

    transactions.slice(0, 3).forEach((tx) => {
      items.push({
        id: `act_${tx.id}`,
        title: `${tx.sourceAccountName.split(' ')[0]} settled to ${tx.destinationAccountName.split(' ')[0]}`,
        meta: `${new Date(tx.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} · ${tx.executionTimeMs}ms`,
        badge: `₹${tx.amount.toLocaleString('en-IN')}`,
        positive: false,
        icon: 'tx',
      });
    });

    if (pendingHoldsCount > 0) {
      items.push({
        id: 'act_holds',
        title: `${pendingHoldsCount} Pre-Auth Escrow Hold(s) active`,
        meta: `Locked ₹${totalHeld.toLocaleString('en-IN')} · Two-Phase Commit`,
        icon: 'lock',
      });
    }

    items.push({
      id: 'act_merkle',
      title: isHealthy ? 'SHA-256 Merkle chain verified' : 'Cryptographic hash mismatch detected',
      meta: `${audit?.totalLedgerEntries ?? 0} immutable entries · Δ ₹${(audit?.delta ?? 0).toFixed(2)}`,
      icon: 'shield',
    });

    items.push({
      id: 'act_locks',
      title: 'Serializable Dijkstra lock ordering',
      meta: 'Lexicographical row-lock queue active',
      icon: 'user',
    });

    return items.slice(0, 2);
  }, [transactions, pendingHoldsCount, totalHeld, isHealthy, audit]);

  const getAccountIcon = (type: Account['type']) => {
    if (type === 'MERCHANT') return Store;
    if (type === 'TREASURY') return Building2;
    return User;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)_minmax(0,1fr)] gap-3.5 items-start">
      {/* LEFT COLUMN */}
      <div className="space-y-3.5">
        {/* 1. Total Balance / Liquidity Card */}
        <div className="mintora-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-semibold text-[var(--ink-2)]">
                  Total Liquidity
                </span>
                <button
                  type="button"
                  onClick={() => setHideBalances(!hideBalances)}
                  title={hideBalances ? 'Show balances' : 'Mask balances'}
                  className="text-[var(--muted)] hover:text-[var(--ink)] transition-colors p-0.5 rounded"
                >
                  {hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="text-[26px] xl:text-[29px] font-bold tracking-[-0.025em] leading-[1.1] text-[var(--ink)] font-mono-num">
                {formatINR(totalLiquidity, hideBalances)}
              </div>
              <div className="flex items-center gap-1.5 text-[12px] font-medium">
                <span className={isHealthy ? 'text-[var(--good)] font-semibold' : 'text-[var(--bad)] font-semibold'}>
                  {isHealthy ? '↑ 100% Balanced' : '⚠ Drift Alert'}
                </span>
                <span className="text-[var(--muted)]">
                  · {accounts.length} core entities
                </span>
              </div>
            </div>

            <div className="w-[42px] h-[42px] rounded-[13px] bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* 2. Dark Featured Vault Card (My Card equivalent) */}
        {featuredAccount && (
          <div className="mycard-rings rounded-[20px] px-5 py-4 text-[#eaf5ef] aspect-[1.82] flex flex-col justify-between">
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[13px] font-semibold text-white/95 truncate">
                  {featuredAccount.name}
                </span>
                <span className="text-[11px] text-[#a9c2b7] font-mono-num truncate">
                  · {featuredAccount.vpa}
                </span>
              </div>
              <Wifi className="w-4 h-4 text-white/75 rotate-90 shrink-0" />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="text-[17px] xl:text-[19px] font-semibold tracking-[0.12em] text-white font-mono-num">
                •••• •••• {featuredAccount.accountNumber.slice(-4)}
              </div>
              {/* Mastercard-style overlapping circles */}
              <div className="flex items-center shrink-0" aria-hidden="true">
                <span className="w-6 h-6 rounded-full bg-[#e2492f]/90" />
                <span className="w-6 h-6 rounded-full bg-[#f2a71b]/90 -ml-2.5" />
              </div>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-[11px] text-[#a9c2b7]">Avail</span>
                <span className="text-[15px] font-bold text-white font-mono-num">
                  {formatINR(featuredAccount.balance, hideBalances)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenQrModal(featuredAccount)}
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white/90 hover:text-white transition-colors group"
              >
                <span>View QR</span>
                <span className="w-6 h-6 rounded-full border border-white/25 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                  <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            </div>
          </div>
        )}

        {/* 3. Accounts Compact List Card */}
        <div className="mintora-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold tracking-[-0.005em] text-[var(--ink)]">
              Accounts
            </h2>
            <button
              type="button"
              onClick={() => onOpenTransferModal('INSTANT', featuredAccount?.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[9px] bg-[var(--card-2)] hover:bg-[var(--accent-soft)] text-[var(--ink)] hover:text-[var(--accent-text)] text-[11.5px] font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Transfer</span>
            </button>
          </div>

          <div className="divide-y divide-[var(--line)]">
            {accounts.slice(0, 2).map((acc, idx) => {
              const Icon = getAccountIcon(acc.type);
              const palette = TILE_PALETTES[idx % TILE_PALETTES.length];
              const isSelected = featuredAccount?.id === acc.id;

              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onSelectAccount(acc.id)}
                  className={`w-full py-2 flex items-center justify-between gap-2.5 text-left transition-colors rounded-lg px-1 -mx-1 ${
                    isSelected ? 'bg-[var(--card-2)]/70' : 'hover:bg-[var(--card-2)]/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-[36px] h-[36px] rounded-[11px] flex items-center justify-center shrink-0 ${palette.bg} ${palette.text}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[var(--ink)] truncate">
                        {acc.name}
                      </div>
                      <div className="text-[11px] text-[var(--muted)] font-mono-num truncate">
                        •••• {acc.accountNumber.slice(-4)} · {acc.vpa}
                      </div>
                    </div>
                  </div>
                  <div className="text-[13px] font-bold text-[var(--ink)] font-mono-num shrink-0">
                    {formatINR(acc.balance, hideBalances)}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('accounts')}
            className="pt-0.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--accent-text)] hover:underline"
          >
            <span>View all {accounts.length} accounts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* MIDDLE COLUMN (1.55fr) */}
      <div className="space-y-3.5">
        {/* 1. Overview Dual-Line Area Chart Card */}
        <div className="mintora-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold tracking-[-0.005em] text-[var(--ink)]">
              Overview
            </h2>

            <div className="flex items-center p-[3px] rounded-[11px] bg-[var(--card-2)] text-[12px] font-semibold">
              {(['week', 'month', 'year'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 rounded-[8px] capitalize transition-all ${
                    timeframe === tf
                      ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Two Summary Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-[14px] bg-[var(--card-2)] px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--muted)]">
                <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                <span>Credits Settled</span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[17px] font-bold text-[var(--ink)] font-mono-num">
                  {formatINR(totalCredits, hideBalances)}
                </span>
                <span className="text-[11.5px] font-semibold text-[var(--good)]">
                  ↑ {audit?.totalTransactions ?? 0} txns
                </span>
              </div>
            </div>

            <div className="rounded-[14px] bg-[var(--card-2)] px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--muted)]">
                <span className="w-2 h-2 rounded-full bg-[var(--accent2)]" />
                <span>Debits Settled</span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[17px] font-bold text-[var(--ink)] font-mono-num">
                  {formatINR(totalDebits, hideBalances)}
                </span>
                <span className="text-[11.5px] font-semibold text-[var(--accent2-text)]">
                  Δ ₹{(audit?.delta ?? 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive SVG Dual-Line Chart */}
          <div className="relative select-none pt-1">
            <svg
              viewBox={`0 0 ${chartGeom.W} ${chartGeom.H}`}
              className="w-full h-[192px] overflow-visible"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="vcCreditGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#137a5c" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#137a5c" stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="vcDebitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2f62d6" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#2f62d6" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines + Y-Axis Labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = chartGeom.padT + chartGeom.plotH * (1 - ratio);
                const val = Math.round(maxChartVal * ratio);
                return (
                  <g key={idx}>
                    <line
                      x1={chartGeom.padL}
                      y1={y}
                      x2={chartGeom.W - chartGeom.padR}
                      y2={y}
                      stroke="currentColor"
                      className="text-[var(--line)]"
                      strokeDasharray={ratio === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={chartGeom.padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-[var(--muted)] text-[10.5px] font-medium"
                    >
                      {val === 0 ? '₹0' : formatCompactINR(val)}
                    </text>
                  </g>
                );
              })}

              {/* Area Fills */}
              <path d={chartGeom.creditArea} fill="url(#vcCreditGrad)" />
              <path d={chartGeom.debitArea} fill="url(#vcDebitGrad)" />

              {/* Lines */}
              <path
                d={chartGeom.creditLine}
                fill="none"
                stroke="#137a5c"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d={chartGeom.debitLine}
                fill="none"
                stroke="#2f62d6"
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {/* Active Crosshair */}
              {activePoint && (
                <g>
                  <line
                    x1={activePoint.x}
                    y1={chartGeom.padT}
                    x2={activePoint.x}
                    y2={chartGeom.padT + chartGeom.plotH}
                    stroke="currentColor"
                    className="text-[var(--line-2)]"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.yCredit}
                    r="5"
                    fill="#fbfdfc"
                    stroke="#137a5c"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.yDebit}
                    r="5"
                    fill="#fbfdfc"
                    stroke="#2f62d6"
                    strokeWidth="2.5"
                  />
                </g>
              )}

              {/* X-Axis Labels + Invisible Hover Hit Columns */}
              {chartGeom.points.map((pt, idx) => (
                <g key={pt.label}>
                  <text
                    x={pt.x}
                    y={chartGeom.H - 4}
                    textAnchor="middle"
                    className={`text-[10.5px] font-medium ${
                      idx === activePointIdx ? 'fill-[var(--ink)] font-semibold' : 'fill-[var(--muted)]'
                    }`}
                  >
                    {pt.label}
                  </text>
                  <rect
                    x={pt.x - 28}
                    y={chartGeom.padT}
                    width="56"
                    height={chartGeom.plotH}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                  />
                </g>
              ))}
            </svg>

            {/* Floating Hover Tooltip Card (Mintora style) */}
            {activePoint && (
              <div
                className="pointer-events-none absolute top-4 rounded-[12px] bg-[var(--card)] px-3 py-2 text-[11.5px] shadow-[0_10px_24px_-8px_rgba(14,40,30,0.28),0_0_0_1px_var(--line)] transition-all duration-150"
                style={{
                  left: `${Math.min(Math.max((activePoint.x / chartGeom.W) * 100, 14), 66)}%`,
                }}
              >
                <div className="font-semibold text-[var(--ink)] mb-1">{activePoint.label}</div>
                <div className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-[var(--muted)]">
                    <span className="w-2 h-2 rounded-full bg-[#137a5c]" />
                    Credits
                  </span>
                  <span className="font-semibold text-[var(--ink)] font-mono-num">
                    {hideBalances ? '₹••••' : `₹${activePoint.credits.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 mt-0.5">
                  <span className="flex items-center gap-1.5 text-[var(--muted)]">
                    <span className="w-2 h-2 rounded-full bg-[#2f62d6]" />
                    Debits
                  </span>
                  <span className="font-semibold text-[var(--ink)] font-mono-num">
                    {hideBalances ? '₹••••' : `₹${activePoint.debits.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. Recent Transactions Card */}
        <div className="mintora-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.005em] text-[var(--ink)]">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className="text-[12.5px] font-semibold text-[var(--accent-text)] hover:underline"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-[var(--line)]">
            {recentRows.map((row) => {
              const palette = TILE_PALETTES[row.paletteIdx];
              return (
                <div
                  key={row.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-[40px] h-[40px] rounded-[12px] flex items-center justify-center shrink-0 ${palette.bg} ${palette.text}`}
                    >
                      <ArrowUpRight className="w-[18px] h-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-semibold text-[var(--ink)] truncate">
                          {row.title}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-[6px] bg-[var(--card-2)] text-[10px] font-semibold text-[var(--muted)] uppercase">
                          {row.status}
                        </span>
                      </div>
                      <div className="text-[12px] text-[var(--muted)] truncate">
                        {row.subtitle} · {row.time}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`text-[13.5px] font-bold font-mono-num shrink-0 ${
                      row.isCredit ? 'text-[var(--good)]' : 'text-[var(--bad)]'
                    }`}
                  >
                    {row.isCredit ? '+ ' : '− '}
                    {formatINR(row.amount, hideBalances)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="space-y-3.5">
        {/* 1. Dark Quick Actions Card */}
        <div className="rounded-[20px] bg-[var(--dark-card)] text-[var(--dark-ink)] p-4 shadow-[0_18px_34px_-22px_rgba(6,20,15,0.8)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.005em]">
              Quick Actions
            </h2>
            <button
              type="button"
              onClick={() => onOpenTransferModal('INSTANT', featuredAccount?.id)}
              title="New atomic transfer"
              className="w-[34px] h-[34px] rounded-full bg-[var(--qa-send)] text-[var(--qa-ink)] flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Plus className="w-4 h-4 stroke-[2.4]" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            <button
              type="button"
              onClick={() => onOpenTransferModal('INSTANT', featuredAccount?.id)}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="qa-tile w-[52px] h-[52px] bg-[var(--qa-send)] text-[var(--qa-ink)] flex items-center justify-center">
                <Send className="w-[18px] h-[18px]" />
              </div>
              <span className="text-[11px] font-medium text-[var(--dark-muted)] group-hover:text-[var(--dark-ink)] transition-colors">
                Send Money
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenTransferModal('TWOPHASE', featuredAccount?.id)}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="qa-tile w-[52px] h-[52px] bg-[var(--qa-funds)] text-[var(--qa-ink)] flex items-center justify-center">
                <Lock className="w-[18px] h-[18px]" />
              </div>
              <span className="text-[11px] font-medium text-[var(--dark-muted)] group-hover:text-[var(--dark-ink)] transition-colors">
                Pre-Auth
              </span>
            </button>

            <button
              type="button"
              onClick={() => featuredAccount && onOpenQrModal(featuredAccount)}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="qa-tile w-[52px] h-[52px] bg-[var(--qa-bills)] text-[var(--qa-ink)] flex items-center justify-center">
                <QrCode className="w-[18px] h-[18px]" />
              </div>
              <span className="text-[11px] font-medium text-[var(--dark-muted)] group-hover:text-[var(--dark-ink)] transition-colors">
                QR Pay
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('stress-test')}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="qa-tile w-[52px] h-[52px] bg-[var(--qa-fx)] text-[var(--qa-ink)] flex items-center justify-center">
                <Zap className="w-[18px] h-[18px]" />
              </div>
              <span className="text-[11px] font-medium text-[var(--dark-muted)] group-hover:text-[var(--dark-ink)] transition-colors">
                Stress Lab
              </span>
            </button>
          </div>
        </div>

        {/* 2. Liquidity / Ledger Breakdown Donut Card */}
        <div className="mintora-card p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14.5px] font-semibold tracking-[-0.005em] text-[var(--ink)]">
              Ledger Breakdown
            </h2>
            <div className="flex items-center p-[3px] rounded-[11px] bg-[var(--card-2)] text-[11.5px] font-semibold">
              <button
                type="button"
                onClick={() => setBreakdownMode('wallets')}
                className={`px-2.5 py-1 rounded-[8px] transition-all ${
                  breakdownMode === 'wallets'
                    ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Wallets
              </button>
              <button
                type="button"
                onClick={() => setBreakdownMode('flow')}
                className={`px-2.5 py-1 rounded-[8px] transition-all ${
                  breakdownMode === 'flow'
                    ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Flow
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Gapped SVG Donut */}
            <div className="relative w-[120px] h-[120px] shrink-0">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="60"
                  fill="none"
                  stroke="currentColor"
                  className="text-[var(--card-3)]"
                  strokeWidth="22"
                />
                {donutArcs.map((arc) => (
                  <circle
                    key={arc.label}
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke={arc.color}
                    strokeWidth="22"
                    strokeDasharray={arc.dasharray}
                    strokeDashoffset={arc.dashoffset}
                    strokeLinecap="butt"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[17px] font-bold text-[var(--ink)] font-mono-num leading-tight">
                  {hideBalances ? '••••' : formatCompactINR(donutData.total)}
                </span>
                <span className="text-[11px] font-medium text-[var(--muted)]">
                  Total
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="flex-1 space-y-2 min-w-0">
              {donutArcs.map((seg) => (
                <div
                  key={seg.label}
                  className="flex items-center justify-between gap-2 text-[12.5px]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="text-[var(--ink-2)] font-medium truncate">
                      {seg.label}
                    </span>
                  </div>
                  <span className="font-semibold text-[var(--ink)] font-mono-num shrink-0">
                    {seg.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('ledger')}
            className="pt-0.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--accent-text)] hover:underline"
          >
            <span>Inspect full ledger</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3. Recent Activity Card */}
        <div className="mintora-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.005em] text-[var(--ink)]">
              Recent Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('blockchain')}
              className="text-[12.5px] font-semibold text-[var(--accent-text)] hover:underline"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-[var(--line)]">
            {activityItems.map((item) => {
              const Icon =
                item.icon === 'lock'
                  ? Lock
                  : item.icon === 'shield'
                  ? ShieldCheck
                  : item.icon === 'user'
                  ? CreditCard
                  : ArrowLeftRight;

              return (
                <div
                  key={item.id}
                  className="py-1.5 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-[34px] h-[34px] rounded-full bg-[var(--card-2)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-[var(--ink)] truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[var(--muted)] truncate">
                        {item.meta}
                      </div>
                    </div>
                  </div>
                  {item.badge && (
                    <span className="text-[12px] font-bold text-[var(--bad)] font-mono-num shrink-0">
                      − {item.badge}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
