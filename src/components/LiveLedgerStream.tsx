'use client';

import React, { useState } from 'react';
import { LedgerEntry, Transaction, InvariantAudit } from '@/lib/types';
import { Download, Search, Table as TableIcon, Layers } from 'lucide-react';
import { MerkleChainExplorer } from './MerkleChainExplorer';

interface LiveLedgerStreamProps {
  entries: LedgerEntry[];
  transactions: Transaction[];
  audit?: InvariantAudit | null;
  onRefresh?: () => void;
}

export const LiveLedgerStream: React.FC<LiveLedgerStreamProps> = ({
  entries,
  transactions,
  audit = null,
  onRefresh = () => {},
}) => {
  const [viewMode, setViewMode] = useState<'TABLE' | 'CHAIN'>('TABLE');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'DEBIT' | 'CREDIT'>('ALL');

  const filteredEntries = entries.filter((entry) => {
    const matchesSearch =
      entry.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (entry.vpa && entry.vpa.toLowerCase().includes(searchTerm.toLowerCase())) ||
      entry.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'ALL' || entry.type === filterType;

    return matchesSearch && matchesType;
  });

  const exportCSV = () => {
    const headers = [
      'Entry ID',
      'UPI Transaction ID',
      'Account Name',
      'UPI VPA',
      'Type',
      'Amount (INR)',
      'Balance After (INR)',
      'Prev Hash',
      'SHA256 Hash',
      'Timestamp',
    ];
    const rows = entries.map((e) => [
      e.id,
      e.transactionId,
      `"${e.accountName}"`,
      `"${e.vpa || ''}"`,
      e.type,
      e.amount.toFixed(2),
      e.balanceAfter.toFixed(2),
      e.prevHash || '',
      e.hash,
      e.createdAt,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `vaultcore_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-3.5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h3 className="text-[16px] font-semibold text-[var(--ink)]">
            Immutable Double-Entry Ledger
          </h3>
          <p className="text-[12.5px] text-[var(--muted)]">
            Append-only audit trail with cryptographic SHA-256 hash chaining ({transactions.length} settled txns)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-[3px] rounded-[11px] bg-[var(--card)] shadow-[0_0_0_1px_var(--line)] text-[12px] font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('TABLE')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-[8px] transition-all ${
                viewMode === 'TABLE'
                  ? 'bg-[var(--card-2)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('CHAIN')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-[8px] transition-all ${
                viewMode === 'CHAIN'
                  ? 'bg-[var(--card-2)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Merkle Chain</span>
            </button>
          </div>

          <button
            type="button"
            onClick={exportCSV}
            className="flex items-center gap-1.5 h-[36px] px-3 rounded-[10px] bg-[var(--card)] shadow-[0_0_0_1px_var(--line)] hover:bg-[var(--card-2)] text-[var(--ink)] text-[12px] font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {viewMode === 'CHAIN' ? (
        <MerkleChainExplorer entries={entries} audit={audit} onRefresh={onRefresh} />
      ) : (
        <div className="mintora-card overflow-hidden">
          {/* Controls toolbar */}
          <div className="p-3.5 border-b border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search account, VPA, or txn..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[10px] pl-9 pr-3 py-1.5 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
              />
            </div>

            <div className="flex items-center p-[3px] rounded-[10px] bg-[var(--card-2)] self-end sm:self-auto text-[11.5px] font-semibold">
              {(['ALL', 'DEBIT', 'CREDIT'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1 rounded-[8px] transition-all ${
                    filterType === type
                      ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto mintora-scroll">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[var(--card-2)] border-b border-[var(--line)] text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider sticky top-0 z-10">
                <tr>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Txn ID</th>
                  <th className="py-3 px-4">Account & VPA</th>
                  <th className="py-3 px-4">Entry</th>
                  <th className="py-3 px-4 text-right">Amount (₹)</th>
                  <th className="py-3 px-4 text-right">Balance After</th>
                  <th className="py-3 px-4">Merkle Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {filteredEntries.slice(0, 50).map((entry) => {
                  const isDebit = entry.type === 'DEBIT';

                  return (
                    <tr
                      key={entry.id}
                      className={`hover:bg-[var(--card-2)]/60 transition-colors ${
                        entry.isTampered ? 'bg-[var(--bad-soft)]' : ''
                      }`}
                    >
                      <td className="py-3 px-4 text-[var(--muted)] text-[12px] font-mono-num whitespace-nowrap">
                        {new Date(entry.createdAt).toLocaleTimeString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-[var(--ink-2)] font-mono text-[12px] font-medium whitespace-nowrap">
                        {entry.transactionId.replace('upi_', '')}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--ink)]">{entry.accountName}</div>
                        <div className="text-[11px] text-[var(--muted)] font-mono-num">{entry.vpa}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            isDebit
                              ? 'bg-[var(--bad-soft)] text-[var(--bad)]'
                              : 'bg-[var(--good-soft)] text-[var(--good)]'
                          }`}
                        >
                          {entry.type}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-bold font-mono-num whitespace-nowrap ${
                          isDebit ? 'text-[var(--bad)]' : 'text-[var(--good)]'
                        }`}
                      >
                        {isDebit ? '− ' : '+ '}₹
                        {entry.amount.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="py-3 px-4 text-right text-[var(--ink)] font-semibold font-mono-num whitespace-nowrap">
                        ₹
                        {entry.balanceAfter.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td
                        className="py-3 px-4 text-[var(--muted)] font-mono text-[11.5px] truncate max-w-[140px]"
                        title={entry.hash}
                      >
                        <span className={entry.isTampered ? 'text-[var(--bad)] font-bold' : ''}>
                          {entry.hash.substring(0, 12)}...
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
