'use client';

import React, { useState } from 'react';
import { Account } from '@/lib/types';
import { Send, ArrowDownLeft, QrCode, Lock, Building2, Store, User } from 'lucide-react';
import { UpiQrModal } from './UpiQrModal';

interface WalletCardsProps {
  accounts: Account[];
  onSelectTransfer: (sourceId: string, destId?: string) => void;
  selectedSourceId: string;
  onRefresh: () => void;
}

const ICON_TONES = [
  'bg-[#e2f2ea] dark:bg-[#17382b] text-[#137a5c] dark:text-[#5cd4ae]',
  'bg-[#e3ecfa] dark:bg-[#1a2b4a] text-[#2f62d6] dark:text-[#8ab0ff]',
  'bg-[#faefd6] dark:bg-[#3a2e14] text-[#a87508] dark:text-[#fbbf24]',
  'bg-[#fbe5de] dark:bg-[#3d1f18] text-[#b5361f] dark:text-[#fb7185]',
  'bg-[#e6ecea] dark:bg-[#1e2d28] text-[#2b463b] dark:text-[#a9c2b7]',
];

export const WalletCards: React.FC<WalletCardsProps> = ({
  accounts,
  onSelectTransfer,
  selectedSourceId,
  onRefresh,
}) => {
  const [activeQrAccount, setActiveQrAccount] = useState<Account | null>(null);

  const getEntityIcon = (type: Account['type']) => {
    if (type === 'MERCHANT') return Store;
    if (type === 'TREASURY') return Building2;
    return User;
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[16px] font-semibold text-[var(--ink)] tracking-tight">
            Core Banking Accounts & Wallets
          </h2>
          <p className="text-[12.5px] text-[var(--muted)]">
            Real-time balance states protected by serializable row-level locking
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[var(--card)] shadow-[0_0_0_1px_var(--line)] text-[12px] font-semibold text-[var(--muted)] font-mono-num">
          {accounts.length} active entities
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((acc, idx) => {
          const isSelected = selectedSourceId === acc.id;
          const hasHeldFunds = (acc.heldBalance || 0) > 0;
          const Icon = getEntityIcon(acc.type);
          const tone = ICON_TONES[idx % ICON_TONES.length];

          return (
            <div
              key={acc.id}
              className={`mintora-card p-[18px] flex flex-col justify-between transition-all ${
                isSelected ? 'ring-2 ring-[var(--accent)]' : ''
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-[42px] h-[42px] rounded-[13px] flex items-center justify-center shrink-0 ${tone}`}
                    >
                      <Icon className="w-[19px] h-[19px]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[var(--ink)] truncate">
                        {acc.name}
                      </div>
                      <div className="text-[12px] text-[var(--muted)] font-mono-num truncate">
                        {acc.vpa}
                      </div>
                    </div>
                  </div>

                  <span className="text-[10.5px] font-semibold text-[var(--accent-text)] bg-[var(--accent-soft)] px-2 py-0.5 rounded-full shrink-0">
                    {acc.type}
                  </span>
                </div>

                {/* Bank & Account Number */}
                <div className="mt-3.5 text-[12px] text-[var(--muted)] flex items-center justify-between gap-2">
                  <span className="truncate">{acc.bankName}</span>
                  <span className="font-mono-num text-[11.5px] shrink-0">
                    {acc.accountNumber}
                  </span>
                </div>

                {/* Balance */}
                <div className="mt-3.5 pt-3 border-t border-[var(--line)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider">
                      Available Balance
                    </span>
                    {hasHeldFunds && (
                      <span className="text-[11px] font-semibold text-[var(--warn)] flex items-center gap-1 font-mono-num">
                        <Lock className="w-3 h-3" />
                        <span>Held: ₹{acc.heldBalance?.toLocaleString('en-IN')}</span>
                      </span>
                    )}
                  </div>

                  <div className="text-[22px] font-bold font-mono-num text-[var(--ink)] tracking-[-0.02em] mt-1">
                    ₹
                    {acc.balance.toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-[var(--line)] grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onSelectTransfer(acc.id)}
                  className="flex items-center justify-center gap-1.5 h-[34px] px-2 rounded-[10px] bg-[var(--card-2)] hover:bg-[var(--accent-soft)] text-[var(--ink)] hover:text-[var(--accent-text)] text-[12px] font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTransfer('', acc.id)}
                  className="flex items-center justify-center gap-1.5 h-[34px] px-2 rounded-[10px] bg-[var(--card-2)] hover:bg-[var(--accent-soft)] text-[var(--ink)] hover:text-[var(--accent-text)] text-[12px] font-semibold transition-colors"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>Receive</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveQrAccount(acc)}
                  className="flex items-center justify-center gap-1.5 h-[34px] px-2 rounded-[10px] bg-[var(--card-2)] hover:bg-[var(--accent-soft)] text-[var(--ink)] hover:text-[var(--accent-text)] text-[12px] font-semibold transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>QR</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {activeQrAccount && (
        <UpiQrModal
          account={activeQrAccount}
          allAccounts={accounts}
          isOpen={Boolean(activeQrAccount)}
          onClose={() => setActiveQrAccount(null)}
          onPaymentComplete={() => {
            onRefresh();
            setActiveQrAccount(null);
          }}
        />
      )}
    </div>
  );
};
