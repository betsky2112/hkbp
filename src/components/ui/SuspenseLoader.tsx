'use client';

import React, { Suspense } from 'react';

interface SuspenseLoaderProps {
  children: React.ReactNode;
  minHeightClass?: string;
  label?: string;
}

/**
 * Suspense boundary with a space-reserving skeleton fallback to prevent layout shift (CLS).
 */
export const SuspenseLoader: React.FC<SuspenseLoaderProps> = ({
  children,
  minHeightClass = 'min-h-[320px]',
  label = 'Memuat bagian undangan...',
}) => {
  return (
    <Suspense
      fallback={
        <div
          aria-busy="true"
          aria-label={label}
          className={`mx-auto my-8 flex w-full max-w-2xl flex-col justify-center gap-4 rounded-3xl border border-amber-200/70 bg-white/80 p-6 shadow-sm ${minHeightClass}`}
        >
          <div className="mx-auto h-4 w-32 animate-pulse rounded-full bg-amber-200/70" />
          <div className="mx-auto h-7 w-64 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-2 h-24 w-full animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
};

export default SuspenseLoader;
