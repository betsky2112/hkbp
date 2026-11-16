'use client';

import React, { useCallback, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import type { SiteConfig } from '~types/natal';
import {
  BethlehemStarMark,
  ChristmasSnowfall,
  MinimalPineCorner,
  UlosDivider,
} from '~components/ui';
import { panitiaAuthApi } from '../api/panitiaAuthApi';

export interface PanitiaPinGateProps {
  site: SiteConfig;
  onUnlocked: () => void;
}

/**
 * PIN-protected gate for the Committee (/panitia) invitation broadcast portal.
 * Engineered with scroll-safe flexbox sizing so short desktop or mobile-keyboard viewports never clip.
 */
export const PanitiaPinGate: React.FC<PanitiaPinGateProps> = ({
  site,
  onUnlocked,
}) => {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
      e.preventDefault();
      if (!pin.trim() || isLoading) {
        return;
      }

      setIsLoading(true);
      setErrorText(null);
      try {
        await panitiaAuthApi.verifyPin(pin);
        onUnlocked();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Gagal memverifikasi kode akses panitia.';
        setErrorText(message);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, onUnlocked, pin],
  );

  return (
    <div className="relative min-h-dvh w-full overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#0B1536] via-[#172B66] to-[#4A0E1B] px-4 py-6 text-white sm:px-6 sm:py-8">
      <ChristmasSnowfall />

      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-md flex-col items-center justify-center">
        <div className="mb-3 w-full shrink-0 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-200">
            Portal Internal Kepanitiaan
          </p>
          <UlosDivider variant="dark" />
        </div>

        <div className="relative w-full shrink-0 overflow-hidden rounded-3xl border border-amber-300/45 bg-slate-950/55 px-5 py-6 shadow-2xl backdrop-blur-md sm:px-8 sm:py-7">
          <MinimalPineCorner className="absolute -left-1 -top-1 h-11 w-11 opacity-80" />
          <MinimalPineCorner
            flip
            className="absolute -right-1 -top-1 h-11 w-11 opacity-80"
          />

          <div className="flex flex-col items-center text-center">
            <div className="mb-2 rounded-full border border-amber-300/60 bg-white/10 p-2 shadow-lg">
              <Image
                src={site.logoPath}
                alt={`Logo ${site.churchName}`}
                width={60}
                height={60}
                priority
                className="h-14 w-14 object-contain sm:h-16 sm:w-16"
              />
            </div>

            <BethlehemStarMark className="-my-1 scale-90" />

            <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-crimson/75 px-3.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-100">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              Khusus Panitia Natal NHKBP
            </span>

            <h1 className="font-serif text-xl font-bold text-amber-50 sm:text-2xl">
              Generator Link Undangan
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-blue-100/90 sm:text-sm">
              Masukkan Kode Akses Panitia untuk membuat dan membagikan tautan undangan personal Naposobulung Pangaranto.
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="committee-pin-input"
                className="mb-1.5 block text-sm font-semibold text-amber-100"
              >
                Kode Akses / PIN Panitia
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-amber-300">
                  <KeyRound className="h-4 w-4" />
                </span>
                <input
                  id="committee-pin-input"
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Masukkan kode akses..."
                  required
                  autoComplete="off"
                  className="min-h-[48px] w-full rounded-xl border border-amber-300/45 bg-slate-900/90 py-2.5 pl-10 pr-12 text-base font-semibold tracking-wider text-white outline-none transition-colors duration-200 placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-amber-300 focus:ring-2 focus:ring-amber-300/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  aria-label={
                    showPin ? 'Sembunyikan kode akses' : 'Tampilkan kode akses'
                  }
                  className="absolute inset-y-0 right-1 my-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-amber-200/85 transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  {showPin ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {errorText && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/50 bg-rose-950/75 px-3.5 py-2.5 text-sm font-medium text-rose-100"
              >
                {errorText}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !pin.trim()}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-6 py-2.5 text-base font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition-all duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              <span>{isLoading ? 'Memverifikasi...' : 'Masuk Portal Panitia'}</span>
            </button>
          </form>

          <div className="mt-4 border-t border-white/10 pt-3.5 text-center">
            <Link
              href="/"
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-amber-100/90 transition-colors duration-200 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Halaman Undangan Publik</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PanitiaPinGate;
