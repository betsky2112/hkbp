'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { NatalConfig, WishEntry } from '~types/natal';
import {
  BethlehemStarMark,
  ChristmasSnowfall,
  DeveloperCreditModal,
  SuspenseLoader,
  ToastBanner,
} from '~components/ui';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { CoverGate } from './CoverGate';
import { FloatingNav } from './FloatingNav';
import { HeroSection } from './HeroSection';
import { VirtualCandleCard } from './VirtualCandleCard';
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
  initialCandleCount?: number;
}

/**
 * Top-level Sacred Simple Christmas SPA experience coordinating the cover gate,
 * floating navigation pill, audio player, lazy-loaded content sections, and toast state.
 */
export const InvitationExperience: React.FC<InvitationExperienceProps> = ({
  config,
  guestName,
  initialWishes,
  initialCandleCount = 0,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showCreditModal, setShowCreditModal] = useState(false);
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
              helpdeskPhone={config.donation.whatsapp.phoneNumber}
            />

            <VirtualCandleCard
              initialCount={initialCandleCount}
              onNotify={notify}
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
                churchName={config.site.churchName}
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

              {/* Developer & Creative Media Team Appreciation Badge */}
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowCreditModal(true)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-amber-300/35 bg-white/10 px-4 py-2 text-xs font-semibold text-amber-200 shadow-sm backdrop-blur-sm transition-colors duration-200 hover:border-amber-300 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <BethlehemStarMark className="h-4 w-4 scale-75" />
                  <span>Dibuat dengan Kasih & Pelayanan • Apresiasi Tim Pengembang</span>
                </button>
              </div>
            </div>
          </footer>
        </div>

        <DeveloperCreditModal
          isOpen={showCreditModal}
          churchName={config.site.churchName}
          phoneNumber={config.donation.whatsapp.phoneNumber}
          onClose={() => setShowCreditModal(false)}
        />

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
