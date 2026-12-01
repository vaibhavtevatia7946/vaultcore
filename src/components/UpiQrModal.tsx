'use client';

import React, { useState } from 'react';
import { Account } from '@/lib/types';
import { X, Volume2 } from 'lucide-react';

interface UpiQrModalProps {
  account: Account;
  allAccounts: Account[];
  isOpen: boolean;
  onClose: () => void;
  onPaymentComplete: () => void;
}

export const UpiQrModal: React.FC<UpiQrModalProps> = ({
  account,
  allAccounts,
  isOpen,
  onClose,
  onPaymentComplete,
}) => {
  const [amount, setAmount] = useState<string>('500');
  const [payerId, setPayerId] = useState<string>(
    allAccounts.find((a) => a.id !== account.id)?.id || ''
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [soundboxAlert, setSoundboxAlert] = useState<string | null>(null);

  if (!isOpen) return null;

  const playSoundboxVoice = (receivedAmount: number, payeeName: string) => {
    const text = `VaultCore: ${receivedAmount} rupees received for ${payeeName}`;
    setSoundboxAlert(`Received ₹${receivedAmount.toLocaleString('en-IN')} via UPI transfer.`);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch (e) {}
    }
  };

  const handleQuickPay = async () => {
    if (!payerId || !amount || Number(amount) <= 0) return;
    setIsProcessing(true);
    setSoundboxAlert(null);

    const rrn = `RRN_QR_${Date.now()}_${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const res = await fetch('/api/transfer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': rrn,
        },
        body: JSON.stringify({
          sourceAccountId: payerId,
          destinationAccountId: account.id,
          amount: parseFloat(amount),
          description: `QR Payment to ${account.name}`,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        playSoundboxVoice(parseFloat(amount), account.name);
        onPaymentComplete();
      } else {
        alert(data.error || 'Payment failed');
      }
    } catch (err: any) {
      alert(err.message || 'Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
      <div className="mintora-card max-w-sm w-full p-6 space-y-4 relative animate-fade-in-modal">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--card-2)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-1">
          <div className="text-[15px] font-semibold text-[var(--ink)]">
            {account.name}
          </div>
          <div className="text-[12.5px] font-mono-num font-semibold text-[var(--accent-text)]">
            {account.vpa}
          </div>
          <div className="text-[11.5px] text-[var(--muted)]">
            {account.bankName} · {account.accountNumber}
          </div>
        </div>

        {/* QR Code Container */}
        <div className="flex justify-center my-2">
          <div className="p-4 rounded-[18px] bg-white text-[#10231c] border border-[var(--line)] flex flex-col items-center space-y-2 shadow-sm">
            <div className="w-40 h-40 bg-[#12241e] rounded-[14px] p-3 flex flex-col items-center justify-between">
              <div className="w-full flex justify-between">
                <div className="w-8 h-8 border-4 border-white bg-[#12241e] rounded-sm" />
                <div className="w-8 h-8 border-4 border-white bg-[#12241e] rounded-sm" />
              </div>
              <div className="w-9 h-9 rounded-[10px] bg-[#137a5c] flex items-center justify-center text-white text-[10px] font-bold">
                UPI
              </div>
              <div className="w-full flex justify-between">
                <div className="w-8 h-8 border-4 border-white bg-[#12241e] rounded-sm" />
                <div className="text-[10.5px] font-mono-num text-white font-semibold self-end">
                  ₹{Number(amount || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>
            <span className="text-[10.5px] font-semibold text-[#52675d] tracking-wider uppercase">
              Scan to pay via UPI
            </span>
          </div>
        </div>

        {soundboxAlert && (
          <div className="p-3 rounded-[12px] bg-[var(--good-soft)] text-[var(--good)] text-[12px] font-semibold flex items-center gap-2">
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>{soundboxAlert}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-[var(--ink-2)]">
            Select Amount
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {['200', '500', '1200', '2500'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(preset)}
                className={`py-1.5 rounded-[9px] text-[12px] font-semibold font-mono-num transition-colors ${
                  amount === preset
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--card-2)] text-[var(--ink-2)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                ₹{preset}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-[var(--ink-2)]">
            Simulate Payer
          </label>
          <select
            value={payerId}
            onChange={(e) => setPayerId(e.target.value)}
            className="w-full bg-[var(--card-2)] border border-[var(--line)] rounded-[10px] px-3 py-2 text-[12px] text-[var(--ink)] font-medium"
          >
            {allAccounts
              .filter((a) => a.id !== account.id)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — ₹{a.balance.toLocaleString('en-IN')}
                </option>
              ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleQuickPay}
          disabled={isProcessing || !payerId || Number(amount) <= 0}
          className="w-full h-[42px] rounded-[11px] bg-[var(--accent)] hover:bg-[var(--accent-hi)] text-white text-[13.5px] font-semibold shadow-sm transition-all disabled:opacity-40"
        >
          {isProcessing ? 'Processing...' : `Pay ₹${Number(amount || 0).toLocaleString('en-IN')}`}
        </button>
      </div>
    </div>
  );
};
