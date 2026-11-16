'use client';

import React from 'react';
import { Check, Copy } from 'lucide-react';
import type { BankAccount } from '~types/natal';

export interface BankAccountCardProps {
  account: BankAccount;
  isCopied: boolean;
  onCopy: (account: BankAccount) => void;
}

const CARD_GRADIENTS: Record<BankAccount['accentColor'], string> = {
  blue: 'from-[#0F1F4D] via-[#1E3A8A] to-[#4A0E1B]',
  navy: 'from-[#09122C] via-[#172554] to-[#1E293B]',
  amber: 'from-[#6B2118] via-[#9A3412] to-[#451A03]',
  teal: 'from-[#0F524C] via-[#115E59] to-[#0F172A]',
};

const EmvGoldChip: React.FC = () => (
  <svg
    width="36"
    height="26"
    viewBox="0 0 38 28"
    fill="none"
    className="opacity-90"
    aria-hidden="true"
  >
    <rect
      x="0.75"
      y="0.75"
      width="36.5"
      height="26.5"
      rx="4.5"
      fill="url(#chipGrad)"
      stroke="#FEF3C7"
      strokeOpacity="0.65"
      strokeWidth="1.2"
    />
    <path
      d="M12 1V27M26 1V27M1 10H12M26 10H37M1 18H12M26 18H37M12 14H26"
      stroke="#78350F"
      strokeOpacity="0.45"
      strokeWidth="1"
    />
    <defs>
      <linearGradient id="chipGrad" x1="0" y1="0" x2="38" y2="28">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
  </svg>
);

/**
 * Memoized digital bank/e-wallet card with metallic EMV chip and 44px+ One-Click Copy CTA.
 */
export const BankAccountCard: React.FC<BankAccountCardProps> = React.memo(
  ({ account, isCopied, onCopy }) => {
    const gradient = CARD_GRADIENTS[account.accentColor] ?? CARD_GRADIENTS.blue;

    return (
      <div
        className={`relative overflow-hidden rounded-3xl border border-amber-300/35 bg-gradient-to-br ${gradient} p-5 text-white shadow-sacred sm:p-6`}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border border-amber-300/15 bg-amber-300/5"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-4 min-[480px]:flex-row min-[480px]:items-start min-[480px]:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <div className="flex items-center gap-2">
                <span className="rounded-lg border border-amber-300/35 bg-white/15 px-2.5 py-1 text-xs font-extrabold tracking-wider text-amber-200">
                  {account.shortCode}
                </span>
                <span className="text-sm font-semibold text-amber-50 sm:text-base">
                  {account.bankName}
                </span>
              </div>
              <div className="sm:ml-3">
                <EmvGoldChip />
              </div>
            </div>

            <p className="mt-4 text-xs uppercase tracking-widest text-amber-200/90">
              Nomor Rekening / Tujuan
            </p>
            <p className="tabular-nums-account mt-0.5 break-all font-sans text-xl font-extrabold tracking-wide text-white sm:text-2xl">
              {account.accountNumber}
            </p>
            <p className="mt-1.5 text-sm font-medium text-amber-100/95">
              a.n. {account.accountHolder}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onCopy(account)}
            className={`inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold shadow-lg transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 min-[480px]:w-auto sm:text-sm ${
              isCopied
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
            }`}
          >
            {isCopied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Salin No. Rek</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  },
);

BankAccountCard.displayName = 'BankAccountCard';

export default BankAccountCard;
