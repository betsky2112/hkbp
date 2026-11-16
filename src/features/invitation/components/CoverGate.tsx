'use client';

import React from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { MailOpen, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { EventScheduleConfig, SiteConfig } from '~types/natal';
import {
  BethlehemStarMark,
  ChristmasSnowfall,
  MinimalPineCorner,
  UlosDivider,
} from '~components/ui';

export interface CoverGateProps {
  isOpen: boolean;
  guestName: string | null;
  site: SiteConfig;
  event: EventScheduleConfig;
  onOpenWithMusic: () => void;
  onOpenSilent: () => void;
}

/**
 * Serene, editorial Christmas Cover Gate engineered to fit both tall mobile screens
 * and short desktop/landscape viewports (e.g. 1120x630, 1366x768) without flexbox clipping.
 */
export const CoverGate: React.FC<CoverGateProps> = ({
  isOpen,
  guestName,
  site,
  event,
  onOpenWithMusic,
  onOpenSilent,
}) => {
  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="cover-gate"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden overscroll-contain bg-gradient-to-b from-[#0B1536] via-[#172B66] to-[#4A0E1B] text-center text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Pembuka Undangan Natal Naposobulung HKBP"
        >
          <ChristmasSnowfall />

          {/* Subtle Warm Radial Glow */}
          <div
            className="pointer-events-none fixed inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <div className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl" />
          </div>

          {/* Scroll-safe inner flex wrapper: shrink-0 on children prevents flexbox vertical clipping */}
          <div className="relative z-10 mx-auto flex min-h-full w-full max-w-xl flex-col items-center justify-between gap-2.5 px-4 py-3 sm:gap-3 sm:px-6 sm:py-4">
            {/* Top Greeting */}
            <div className="w-full max-w-md shrink-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-200 sm:text-xs">
                Syalom • Horas • Selamat Natal
              </p>
              <UlosDivider variant="dark" />
            </div>

            {/* Editorial Keepsake Card (shrink-0 prevents CSS flexbox overflow-hidden clipping) */}
            <div className="relative my-auto w-full max-w-md shrink-0 overflow-hidden rounded-3xl border border-amber-300/45 bg-slate-950/50 px-5 py-5 shadow-2xl backdrop-blur-md sm:max-w-lg sm:px-7 sm:py-6">
              <MinimalPineCorner className="absolute -left-1 -top-1 h-11 w-11 opacity-80" />
              <MinimalPineCorner
                flip
                className="absolute -right-1 -top-1 h-11 w-11 opacity-80"
              />

              <div className="relative z-10 flex flex-col items-center">
                <div className="mb-2 rounded-full border border-amber-300/60 bg-white/10 p-2 shadow-lg">
                  <Image
                    src={site.logoPath}
                    alt={`Logo ${site.churchName}`}
                    width={64}
                    height={64}
                    priority
                    className="h-14 w-14 object-contain sm:h-16 sm:w-16"
                  />
                </div>

                <BethlehemStarMark className="-my-1 scale-90" />

                <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-crimson/75 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-100 sm:text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  Undangan Resmi Huria
                </span>

                <h1 className="font-serif text-xl font-bold leading-snug text-amber-50 sm:text-2xl">
                  {event.coverTitle}
                </h1>

                <p className="mt-1.5 text-sm font-semibold text-amber-100/95">
                  {site.churchName}
                </p>
                <p className="mt-0.5 text-xs text-blue-100/85">
                  {site.resortName} • {event.coverSubtitle}
                </p>

                {/* Personalized Recipient Plaque */}
                <div className="mt-3.5 w-full rounded-2xl border border-amber-300/40 bg-slate-950/65 px-4 py-3 shadow-inner">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-amber-300 sm:text-xs">
                    Kepada Yth. Bapak / Ibu / Saudara/i:
                  </p>
                  <p className="mt-1 break-words font-serif text-lg font-bold text-white sm:text-xl">
                    {guestName ?? 'Bapak / Ibu / Saudara/i Terkasih'}
                  </p>
                  <p className="mt-1 text-xs text-amber-100/85">
                    {event.dayDateDisplay} • {event.timeDisplay}
                  </p>
                </div>

                {/* Responsive CTA Actions: stacked on mobile, side-by-side on >=640px to fit short desktop heights */}
                <div className="mt-4 flex w-full flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-center sm:gap-3">
                  <button
                    type="button"
                    onClick={onOpenWithMusic}
                    className="group relative inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/30 transition-all duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 active:brightness-95 sm:text-base"
                  >
                    <span
                      className="animate-gold-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                      aria-hidden="true"
                    />
                    <MailOpen className="relative z-10 h-4 w-4 shrink-0" />
                    <span className="relative z-10">Buka Undangan</span>
                    <Volume2 className="relative z-10 h-4 w-4 shrink-0 opacity-85" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenSilent}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-amber-300/35 bg-white/5 px-4 py-2 text-xs font-semibold text-amber-100/95 transition-colors duration-200 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-sm"
                  >
                    <VolumeX className="h-3.5 w-3.5 shrink-0 opacity-80" />
                    <span>Tanpa Musik</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Caption */}
            <div className="w-full max-w-md shrink-0">
              <p className="text-[11px] text-amber-100/75 sm:text-xs">
                Mohon maaf apabila terdapat kesalahan penulisan nama atau gelar.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CoverGate;
