'use client';

import React, { useMemo } from 'react';
import { Calculator, PieChart } from 'lucide-react';
import { formatRupiah } from '@/lib/formatters';
import type { BudgetEstimationItem } from '~types/natal';

export interface BudgetEstimationCardProps {
  items: BudgetEstimationItem[];
}

/**
 * Displays the itemized Christmas event budget estimation (Taksasi Biaya Natal)
 * with proportional visual share bars and dynamically computed total.
 */
export const BudgetEstimationCard: React.FC<BudgetEstimationCardProps> = React.memo(
  ({ items }) => {
    const totalAmount = useMemo(
      () => items.reduce((sum, item) => sum + Math.max(0, item.amount), 0),
      [items],
    );

    if (items.length === 0) {
      return null;
    }

    return (
      <div
        id="taksasi-biaya"
        className="parchment-card relative mt-8 overflow-hidden rounded-3xl border border-amber-300/80 p-5 shadow-sacred sm:p-7"
      >
        <div
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-gold to-crimson"
          aria-hidden="true"
        />

        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber-200/80 pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-crimson/10 text-crimson">
              <Calculator className="h-5 w-5" />
            </span>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.16em] text-crimson">
                <PieChart className="h-3 w-3" />
                Transparansi Anggaran Panitia
              </span>
              <h3 className="font-serif text-xl font-bold text-primary sm:text-2xl">
                Taksasi Biaya Natal
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                Rincian estimasi kebutuhan dana pelayanan tiap seksi kepanitiaan
              </p>
            </div>
          </div>

          <span className="rounded-full border border-amber-300/80 bg-amber-100/80 px-3.5 py-1 text-xs font-extrabold text-amber-950">
            {items.length} Seksi Pelayanan
          </span>
        </div>

        <ol className="mt-4 divide-y divide-amber-200/60">
          {items.map((item, index) => {
            const sharePercent =
              totalAmount > 0
                ? Math.round((Math.max(0, item.amount) / totalAmount) * 100)
                : 0;

            return (
              <li key={item.id} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                      {index + 1}
                    </span>
                    <span className="truncate text-sm font-bold text-slate-900 sm:text-base">
                      {item.sectionName}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-sans text-sm font-extrabold tabular-nums text-primary sm:text-base">
                      {formatRupiah(item.amount)}
                    </span>
                    <span className="ml-2 hidden rounded-md bg-amber-100/90 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-amber-900 sm:inline-block">
                      {sharePercent}%
                    </span>
                  </div>
                </div>

                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-amber-100"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary via-crimson to-amber-500 transition-all duration-500"
                    style={{ width: `${Math.max(6, sharePercent)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex flex-col justify-between gap-2 rounded-2xl border border-amber-300/90 bg-gradient-to-r from-[#0F1F4D] via-[#1E3A8A] to-[#4A0E1B] px-4 py-3.5 text-white shadow-md sm:flex-row sm:items-center sm:px-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-200">
              Total Taksasi Biaya Natal
            </p>
            <p className="text-xs text-blue-100/90">
              Akumulasi seluruh kebutuhan seksi kepanitiaan
            </p>
          </div>
          <p className="font-serif text-xl font-extrabold tabular-nums text-amber-300 sm:text-2xl">
            {formatRupiah(totalAmount)}
          </p>
        </div>
      </div>
    );
  },
);

BudgetEstimationCard.displayName = 'BudgetEstimationCard';

export default BudgetEstimationCard;
