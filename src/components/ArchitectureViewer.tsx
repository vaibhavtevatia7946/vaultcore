'use client';

import React, { useState } from 'react';
import { Layers, ShieldCheck, Database, Cpu, Lock, CheckCircle, Copy, Terminal } from 'lucide-react';

export const ArchitectureViewer: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const curlExample = `curl -X POST https://vaultcore-mu.vercel.app/api/transfer \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: RRN_$(date +%s)_551920" \\
  -d '{
    "sourceAccountId": "acc_aarav",
    "destinationAccountId": "acc_priya",
    "amount": 2500.00,
    "description": "UPI P2P Split via VaultCore"
  }'`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(curlExample);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="mintora-card p-5 space-y-1.5">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[var(--accent-text)]" />
          <h3 className="text-[16px] font-semibold text-[var(--ink)] tracking-tight">
            Banking Architecture & Technical Specification
          </h3>
        </div>
        <p className="text-[13px] text-[var(--muted)] leading-relaxed max-w-3xl">
          VaultCore models the core banking infrastructure behind modern payment platforms (Stripe, Razorpay, PhonePe), enforcing double-entry auditability, NPCI RRN idempotency, and deadlock-free settlement.
        </p>
      </div>

      {/* 4 Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mintora-card p-5 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#e2f2ea] dark:bg-[#17382b] text-[#137a5c] dark:text-[#5cd4ae] flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[14px] font-semibold text-[var(--ink)]">
                Core Banking Double-Entry
              </h4>
              <span className="text-[11px] font-semibold text-[var(--accent-text)]">
                Invariable Balance Theorem
              </span>
            </div>
          </div>
          <p className="text-[12.5px] text-[var(--muted)] leading-relaxed">
            Every transaction writes two immutable records: 1 DEBIT to the payer and 1 CREDIT to the payee. The balance equation is continuously verified:{' '}
            <span className="font-mono font-semibold text-[var(--good)]">
              Σ(Credits) − Σ(Debits) ≡ ₹0.00
            </span>
            .
          </p>
        </div>

        <div className="mintora-card p-5 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#e3ecfa] dark:bg-[#1a2b4a] text-[#2f62d6] dark:text-[#8ab0ff] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[14px] font-semibold text-[var(--ink)]">
                Deadlock-Free Resource Ordering
              </h4>
              <span className="text-[11px] font-semibold text-[var(--accent2-text)]">
                Dijkstra Coffman Resolution
              </span>
            </div>
          </div>
          <p className="text-[12.5px] text-[var(--muted)] leading-relaxed">
            When users transfer to each other simultaneously, circular wait deadlocks are eliminated by sorting account IDs lexicographically before acquiring locks (`min(ID_A, ID_B)` first).
          </p>
        </div>

        <div className="mintora-card p-5 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#faefd6] dark:bg-[#3a2e14] text-[#a87508] dark:text-[#fbbf24] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[14px] font-semibold text-[var(--ink)]">
                NPCI RRN Idempotency Guard
              </h4>
              <span className="text-[11px] font-semibold text-[var(--warn)]">
                Zero Duplicate Debits on Retries
              </span>
            </div>
          </div>
          <p className="text-[12.5px] text-[var(--muted)] leading-relaxed">
            Every write request requires a unique idempotency key. In-flight requests lock the key; completed payments return the cached payload without secondary ledger debits.
          </p>
        </div>

        <div className="mintora-card p-5 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#fbe5de] dark:bg-[#3d1f18] text-[#b5361f] dark:text-[#fb7185] flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[14px] font-semibold text-[var(--ink)]">
                SHA-256 Merkle Chain
              </h4>
              <span className="text-[11px] font-semibold text-[var(--bad)]">
                Cryptographic Tamper-Evidence
              </span>
            </div>
          </div>
          <p className="text-[12.5px] text-[var(--muted)] leading-relaxed">
            Each entry computes a hash over prior block hash, transaction ID, amounts, and timestamps. Any manual DB modification breaks the cryptographic link downstream.
          </p>
        </div>
      </div>

      {/* Curl Snippet Section */}
      <div className="mintora-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--ink)]">
            <Terminal className="w-4 h-4 text-[var(--accent-text)]" />
            <span>Production CLI Transfer Request</span>
          </div>
          <button
            type="button"
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3 h-[32px] rounded-[9px] bg-[var(--card-2)] text-[var(--ink)] text-[12px] font-semibold hover:bg-[var(--accent-soft)] transition-colors"
          >
            {copied ? (
              <>
                <CheckCircle className="w-3.5 h-3.5 text-[var(--good)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy cURL</span>
              </>
            )}
          </button>
        </div>

        <pre className="p-4 bg-[var(--dark-card)] text-[var(--dark-ink)] rounded-[14px] text-[12px] font-mono overflow-x-auto leading-relaxed">
          {curlExample}
        </pre>
      </div>
    </div>
  );
};
