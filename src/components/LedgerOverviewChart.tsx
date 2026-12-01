'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChartNoAxesCombined } from 'lucide-react';
import { Transaction } from '@/lib/types';

type Period = 'week' | 'month' | 'year';

interface LedgerOverviewChartProps {
  transactions: Transaction[];
}

const money = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const LedgerOverviewChart: React.FC<LedgerOverviewChartProps> = ({ transactions }) => {
  const [period, setPeriod] = useState<Period>('month');

  const series = useMemo(() => {
    const now = new Date();
    const count = period === 'week' ? 7 : period === 'month' ? 30 : 12;
    const buckets = Array.from({ length: count }, (_, index) => {
      const date = new Date(now);
      if (period === 'year') {
        date.setDate(1);
        date.setMonth(now.getMonth() - (count - 1 - index));
      } else {
        date.setDate(now.getDate() - (count - 1 - index));
      }

      const key = period === 'year'
        ? `${date.getFullYear()}-${date.getMonth()}`
        : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

      return {
        key,
        label: period === 'year'
          ? date.toLocaleDateString('en-IN', { month: 'short' })
          : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        value: 0,
        count: 0,
      };
    });
    const bucketByKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));

    transactions.forEach((transaction) => {
      if (!['COMPLETED', 'CAPTURED'].includes(transaction.status)) return;
      const date = new Date(transaction.createdAt);
      if (Number.isNaN(date.getTime())) return;
      const key = period === 'year'
        ? `${date.getFullYear()}-${date.getMonth()}`
        : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      const bucket = bucketByKey.get(key);
      if (bucket) {
        bucket.value += transaction.amount;
        bucket.count += 1;
      }
    });

    return buckets;
  }, [period, transactions]);

  const total = series.reduce((sum, item) => sum + item.value, 0);
  const peak = Math.max(...series.map((item) => item.value), 1);
  const points = series.map((item, index) => ({
    ...item,
    x: 24 + (index * 952) / Math.max(series.length - 1, 1),
    y: 184 - (item.value / peak) * 142,
  }));
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const areaPath = `${linePath} L 976 210 L 24 210 Z`;
  const settledCount = series.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="fintech-card overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400">
            <ChartNoAxesCombined className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span className="text-xs font-semibold">Overview</span>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">Settled transfer volume</p>
              <p className="mt-0.5 text-xl font-bold font-mono-num text-slate-900 dark:text-zinc-100">
                {money(total)}
              </p>
            </div>
            <div className="pb-0.5 text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              {settledCount} settled {settledCount === 1 ? 'transfer' : 'transfers'}
            </div>
          </div>
        </div>

        <div className="flex items-center self-start rounded-xl bg-[#edf5ef] dark:bg-[#24372b] p-1 text-[11px] font-medium">
          {(['week', 'month', 'year'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setPeriod(option)}
              aria-pressed={period === option}
              className={`rounded-lg px-3 py-1.5 capitalize transition-colors ${
                period === option
                  ? 'bg-white dark:bg-[#324a39] text-[#24543d] dark:text-[#d9f0df] shadow-sm'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="px-3 pb-4 sm:px-5 sm:pb-5">
        <svg
          className="h-44 w-full overflow-visible sm:h-52"
          viewBox="0 0 1000 230"
          role="img"
          aria-label={`${period} settled transfer volume chart`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="ledger-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#4e9a73" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#4e9a73" stopOpacity="0.015" />
            </linearGradient>
          </defs>
          {[42, 98, 154, 210].map((y) => (
            <line key={y} x1="24" x2="976" y1={y} y2={y} className="chart-gridline" />
          ))}
          <path d={areaPath} fill="url(#ledger-area)" className="chart-area" />
          <path d={linePath} className="chart-line" />
          {points.map((point, index) => (
            <circle
              key={point.key}
              cx={point.x}
              cy={point.y}
              r={point.value > 0 ? 4 : 2.5}
              className="chart-point"
              style={{ animationDelay: `${Math.min(index * 18, 260)}ms` }}
            >
              <title>{`${point.label}: ${money(point.value)}`}</title>
            </circle>
          ))}
        </svg>
        <div className="flex justify-between px-2 text-[10px] text-slate-400 dark:text-zinc-500">
          <span>{series[0]?.label}</span>
          <span>{series[Math.floor(series.length / 2)]?.label}</span>
          <span>{series[series.length - 1]?.label}</span>
        </div>
        {settledCount === 0 && (
          <p className="mt-2 text-center text-[11px] text-slate-400 dark:text-zinc-500">
            Settled transfer activity will appear here.
          </p>
        )}
      </div>
    </section>
  );
};
