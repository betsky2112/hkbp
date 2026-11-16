'use client';

import React from 'react';
import Image from 'next/image';
import { Download, QrCode } from 'lucide-react';
import type { QrisConfig } from '~types/natal';

export interface QrisCardProps {
  qris: QrisConfig;
}

/**
 * Memoized QRIS preview card with accessible download CTA.
 */
export const QrisCard: React.FC<QrisCardProps> = React.memo(({ qris }) => {
  if (!qris.enabled) {
    return null;
  }

  return (
    <div className="parchment-card mt-6 rounded-3xl border-2 border-amber-300/65 p-5 text-center shadow-card sm:p-6">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary">
        <QrCode className="h-3.5 w-3.5 text-crimson" />
        <span>Scan / Unduh QRIS Natal</span>
      </div>
      <p className="mt-2 text-base font-bold text-slate-900">
        {qris.merchantName}
      </p>
      <p className="text-xs text-slate-600 sm:text-sm">NMID: {qris.nmid}</p>

      <div className="mx-auto mt-4 w-full max-w-[230px] overflow-hidden rounded-2xl border-2 border-amber-300/70 bg-white p-2 shadow-sm">
        <Image
          src={qris.imageSrc}
          alt={`Kode QRIS ${qris.merchantName}`}
          width={260}
          height={310}
          className="h-auto w-full object-contain"
        />
      </div>

      <a
        href={qris.imageSrc}
        download={qris.downloadFileName}
        className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary/25 bg-white px-5 py-2.5 text-sm font-bold text-primary shadow-sm transition-colors duration-200 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Download className="h-4 w-4" />
        <span>Unduh Kode QRIS</span>
      </a>
    </div>
  );
});

QrisCard.displayName = 'QrisCard';

export default QrisCard;
