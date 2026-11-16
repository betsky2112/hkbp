'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { NatalConfig, WishEntry } from '~types/natal';
import {
  BethlehemStarMark,
  ChristmasSnowfall,
  SuspenseLoader,
  ToastBanner,
} from '~components/ui';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { CoverGate } from './CoverGate';
import { FloatingNav } from './FloatingNav';
import { HeroSection } from './HeroSection';
import {
  FloatingAudioPlayer,
  type AudioPlayerHandle,
} from './FloatingAudioPlayer';

const LazyCommitteeSection = React.lazy(
  () => import('~features/committee/components/CommitteeSection'),
);
const LazyEndorsementSection = React.lazy(
  () => import('~features/endorsement/components/EndorsementSection'),
);
const LazyDonationSection = React.lazy(
  () => import('~features/donation/components/DonationSection'),
);
const LazyWishesSection = React.lazy(
  () => import('~features/wishes/components/WishesSection'),
);

export interface InvitationExperienceProps {
  config: NatalConfig;
  guestName: string | null;
  initialWishes: WishEntry[];
}

/**
 * Top-level Sacred Simple Christmas SPA experience coordinating the cover gate,
 * floating navigation pill, audio player, lazy-loaded content sections, and toast state.
 */
export const InvitationExperience: React.FC<InvitationExperienceProps> = ({
  config,
  guestName,
  initialWishes,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const audioRef = useRef<AudioPlayerHandle>(null);
  const toastTimerRef = useRef<number | null>(null);

  useBodyScrollLock(!isOpen);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const notify = useCallback((message: string): void => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const handleOpenWithMusic = useCallback((): void => {
    setIsOpen(true);
    void audioRef.current?.startPlayback();
  }, []);

  const handleOpenSilent = useCallback((): void => {
    setIsOpen(true);
    audioRef.current?.stopPlayback();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-ivory text-slate-900">
        <CoverGate
          isOpen={isOpen}
          guestName={guestName}
          site={config.site}
          event={config.event}
          onOpenWithMusic={handleOpenWithMusic}
          onOpenSilent={handleOpenSilent}
        />

        <div aria-hidden={!isOpen}>
          <FloatingNav visible={isOpen} />

          <main>
            <HeroSection
              site={config.site}
              event={config.event}
              guestName={guestName}
            />

            <SuspenseLoader
              minHeightClass="min-h-[420px]"
              label="Memuat Kata Pengantar dan Struktur Panitia..."
            >
              <LazyCommitteeSection
                event={config.event}
                committee={config.committee}
              />
            </SuspenseLoader>

            <SuspenseLoader
              minHeightClass="min-h-[420px]"
              label="Memuat Lembar Pengesahan Resmi..."
            >
              <LazyEndorsementSection
                endorsement={config.endorsement}
                churchName={config.site.churchName}
              />
            </SuspenseLoader>

            <SuspenseLoader
              minHeightClass="min-h-[480px]"
              label="Memuat Informasi Sumbangan Kasih dan QRIS..."
            >
              <LazyDonationSection
                donation={config.donation}
                guestName={guestName}
                onNotify={notify}
              />
            </SuspenseLoader>

            <SuspenseLoader
              minHeightClass="min-h-[520px]"
              label="Memuat Buku Tamu dan Ucapan Natal..."
            >
              <LazyWishesSection
                initialWishes={initialWishes}
                guestName={guestName}
                onNotify={notify}
              />
            </SuspenseLoader>
          </main>

          <footer className="relative overflow-hidden bg-gradient-to-b from-[#172554] via-[#0F172A] to-[#2B0912] px-4 pb-28 pt-14 text-center text-blue-100 sm:pb-20">
            <ChristmasSnowfall className="opacity-70" />

            <div className="relative z-10 mx-auto max-w-2xl">
              <BethlehemStarMark className="mb-3" />

              <p className="font-serif text-2xl font-bold text-amber-200 sm:text-3xl">
                Syalom, Horas & Selamat Natal!
              </p>
              <p className="mt-2 text-base font-semibold text-amber-50">
                Panitia Natal Remaja dan Naposobulung {config.site.churchName}
              </p>
              <p className="mt-1 text-sm text-blue-100/90">
                {config.site.resortName} • {config.site.regionName}
              </p>

              <p className="mt-7 text-sm text-amber-100/80">
                &ldquo;Kemuliaan bagi Allah di tempat yang mahatinggi&rdquo; • Undangan Digital Resmi RNHKBP
              </p>
            </div>
          </footer>
        </div>

        <FloatingAudioPlayer
          ref={audioRef}
          audioSrc={config.site.audioSrc}
          audioTitle={config.site.audioTitle}
          visible={isOpen}
        />

        <ToastBanner message={toastMessage} />
      </div>
    </MotionConfig>
  );
};

export default InvitationExperience;
