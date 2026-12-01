import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VaultCore — Distributed Banking Ledger & Concurrency Engine',
  description:
    'ACID double-entry core banking ledger with row-level locks, deadlock prevention, SHA-256 Merkle chain, and NPCI RRN idempotency.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const stored = localStorage.getItem('vaultcore-theme');
                if (stored === 'dark') {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg-app)] text-slate-900 dark:text-zinc-100 antialiased selection:bg-emerald-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
