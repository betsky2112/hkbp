'use client';

import React, { useCallback, useState } from 'react';
import { MessageSquareHeart } from 'lucide-react';
import type { AttendanceStatus, WishEntry } from '~types/natal';
import { FestiveConfetti, UlosDivider } from '~components/ui';
import { useWishes } from '../hooks/useWishes';
import type { CreateWishPayload } from '../api/wishesApi';
import { WishForm } from './WishForm';
import { WishCard } from './WishCard';
import { ThankYouWishModal } from './ThankYouWishModal';

export interface WishesSectionProps {
  initialWishes: WishEntry[];
  guestName: string | null;
  onNotify: (message: string) => void;
}

interface SubmittedWishState {
  donorName: string;
  attendance: AttendanceStatus;
}

/**
 * Interactive Christmas greetings, prayer notes, and homecoming RSVP section
 * with festive confetti celebrations and thank-you modal.
 */
export const WishesSection: React.FC<WishesSectionProps> = ({
  initialWishes,
  guestName,
  onNotify,
}) => {
  const { wishes, stats, isSubmitting, errorText, submitWish } = useWishes(
    initialWishes,
    onNotify,
  );

  const [confettiActive, setConfettiActive] = useState(false);
  const [thankYouState, setThankYouState] = useState<SubmittedWishState | null>(null);

  const handleSubmit = useCallback(
    async (payload: CreateWishPayload): Promise<boolean> => {
      const ok = await submitWish(payload);
      if (ok) {
        setConfettiActive(true);
        setThankYouState({
          donorName: payload.name,
          attendance: payload.attendance,
        });
      }
      return ok;
    },
    [submitWish],
  );

  const handleCloseThankYou = useCallback((): void => {
    setThankYouState(null);
  }, []);

  return (
    <section
      id="ucapan"
      className="paper-surface scroll-mt-24 px-4 pb-16 pt-10 text-slate-900 sm:px-6 sm:pb-20"
    >
      <div className="mx-auto max-w-2xl lg:max-w-3xl">
        <UlosDivider label="Ucapan, Doa & Kehadiran" />

        <div className="mt-3 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
            <MessageSquareHeart className="h-3.5 w-3.5 text-crimson" />
            Buku Tamu & Doa Natal
          </span>
          <h2 className="mt-2.5 font-serif text-2xl font-bold text-primary sm:text-3xl">
            Kirim Ucapan & Konfirmasi Kehadiran
          </h2>
          <p className="mx-auto mt-1.5 max-w-prose text-sm text-slate-600 sm:text-base">
            Sampaikan ucapan selamat Natal dan doa terbaik Anda atau konfirmasikan kehadiran pada ibadah perayaan Natal.
          </p>
        </div>

        {/* Summary Counters */}
        <div className="mt-6 grid grid-cols-3 gap-2 text-center sm:gap-4">
          <div className="min-w-0 rounded-2xl border border-amber-300/70 bg-white px-1.5 py-3 shadow-sm sm:px-3 sm:py-3.5">
            <p className="font-serif text-xl font-bold text-primary sm:text-2xl">
              {stats.total}
            </p>
            <p className="mt-0.5 break-words text-[11px] font-semibold leading-tight text-slate-700 sm:text-xs">
              Total Ucapan
            </p>
          </div>
          <div className="min-w-0 rounded-2xl border border-emerald-300/70 bg-emerald-50/85 px-1.5 py-3 shadow-sm sm:px-3 sm:py-3.5">
            <p className="font-serif text-xl font-bold text-emerald-900 sm:text-2xl">
              {stats.hadirCount}
            </p>
            <p className="mt-0.5 break-words text-[11px] font-semibold leading-tight text-emerald-900 sm:text-xs">
              Bisa Hadir
            </p>
          </div>
          <div className="min-w-0 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-1.5 py-3 shadow-sm sm:px-3 sm:py-3.5">
            <p className="font-serif text-xl font-bold text-crimson sm:text-2xl">
              {stats.belumBisaCount}
            </p>
            <p className="mt-0.5 break-words text-[11px] font-semibold leading-tight text-crimson sm:text-xs">
              Doa & Dukungan
            </p>
          </div>
        </div>

        <WishForm
          defaultName={guestName ?? ''}
          isSubmitting={isSubmitting}
          errorText={errorText}
          onSubmit={handleSubmit}
        />

        <div className="mt-6 space-y-3">
          {wishes.length > 0 ? (
            wishes.map((wish) => <WishCard key={wish.id} wish={wish} />)
          ) : (
            <div className="rounded-2xl border border-dashed border-amber-300/80 bg-white/70 p-6 text-center text-slate-500">
              <p className="text-sm font-medium text-slate-700">
                Belum ada ucapan &amp; doa yang dikirimkan.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Jadilah yang pertama menyampaikan ucapan selamat Natal &amp; konfirmasi kehadiran melalui formulir di atas!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Festive Confetti celebration on submit */}
      <FestiveConfetti
        active={confettiActive}
        onComplete={() => setConfettiActive(false)}
      />

      {/* Thank You modal */}
      {thankYouState && (
        <ThankYouWishModal
          isOpen={true}
          donorName={thankYouState.donorName}
          attendance={thankYouState.attendance}
          churchName="HKBP Sei Rampah"
          onClose={handleCloseThankYou}
        />
      )}
    </section>
  );
};

export default WishesSection;
