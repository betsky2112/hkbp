'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { ChevronDown, MessageSquareHeart, Search, X } from 'lucide-react';
import { natalConfig } from '@/data/natal-config';
import type { AttendanceStatus, WishEntry } from '~types/natal';
import { FestiveConfetti, UlosDivider } from '~components/ui';
import { useWishes } from '../hooks/useWishes';
import type { CreateWishPayload } from '../api/wishesApi';
import { WishForm } from './WishForm';
import { WishCard } from './WishCard';
import { ThankYouWishModal } from './ThankYouWishModal';

const WISHES_PAGE_SIZE = 10;

type AttendanceFilter = 'all' | AttendanceStatus;

export interface WishesSectionProps {
  initialWishes: WishEntry[];
  guestName: string | null;
  churchName?: string;
  onNotify: (message: string) => void;
}

interface SubmittedWishState {
  donorName: string;
  attendance: AttendanceStatus;
}

/**
 * Interactive Christmas greetings, prayer notes, and homecoming RSVP section
 * with scalable filtering, search, pagination, confetti celebrations, and thank-you modal.
 */
export const WishesSection: React.FC<WishesSectionProps> = ({
  initialWishes,
  guestName,
  churchName,
  onNotify,
}) => {
  const resolvedChurchName =
    churchName?.trim() || natalConfig.site.churchName;

  const { wishes, stats, isSubmitting, errorText, submitWish } = useWishes(
    initialWishes,
    onNotify,
  );

  const [confettiActive, setConfettiActive] = useState(false);
  const [thankYouState, setThankYouState] =
    useState<SubmittedWishState | null>(null);
  const [attendanceFilter, setAttendanceFilter] =
    useState<AttendanceFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(WISHES_PAGE_SIZE);

  const handleFilterChange = useCallback((nextFilter: AttendanceFilter): void => {
    setAttendanceFilter(nextFilter);
    setVisibleCount(WISHES_PAGE_SIZE);
  }, []);

  const handleSearchChange = useCallback((nextQuery: string): void => {
    setSearchQuery(nextQuery);
    setVisibleCount(WISHES_PAGE_SIZE);
  }, []);

  const handleResetFilters = useCallback((): void => {
    setAttendanceFilter('all');
    setSearchQuery('');
    setVisibleCount(WISHES_PAGE_SIZE);
  }, []);

  const handleLoadMore = useCallback((): void => {
    setVisibleCount((prev) => prev + WISHES_PAGE_SIZE);
  }, []);

  const filteredWishes = useMemo<WishEntry[]>(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return wishes.filter((wish) => {
      if (
        attendanceFilter !== 'all' &&
        wish.attendance !== attendanceFilter
      ) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        wish.name.toLowerCase().includes(normalizedQuery) ||
        wish.message.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [attendanceFilter, searchQuery, wishes]);

  const visibleWishes = useMemo<WishEntry[]>(
    () => filteredWishes.slice(0, visibleCount),
    [filteredWishes, visibleCount],
  );

  const remainingCount = Math.max(
    0,
    filteredWishes.length - visibleWishes.length,
  );
  const isFiltered =
    attendanceFilter !== 'all' || searchQuery.trim().length > 0;

  const handleSubmit = useCallback(
    async (payload: CreateWishPayload): Promise<boolean> => {
      const ok = await submitWish(payload);
      if (ok) {
        setAttendanceFilter('all');
        setSearchQuery('');
        setVisibleCount(WISHES_PAGE_SIZE);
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

  const filterTabs: { id: AttendanceFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Semua', count: stats.total },
    { id: 'hadir', label: 'Hadir', count: stats.hadirCount },
    { id: 'belum_bisa', label: 'Doa', count: stats.belumBisaCount },
  ];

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

        {/* Scalable Filter Tabs & Real-time Search */}
        {wishes.length > 0 && (
          <div className="mt-6 space-y-3 rounded-2xl border border-amber-200/90 bg-white/90 p-3.5 shadow-sm sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="group"
                aria-label="Filter ucapan berdasarkan kehadiran"
                className="flex flex-wrap items-center gap-1.5"
              >
                {filterTabs.map((tab) => {
                  const isActive = attendanceFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleFilterChange(tab.id)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm ${
                        isActive
                          ? 'bg-primary text-white shadow-sm'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-300 hover:bg-amber-50/70'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                          isActive
                            ? 'bg-white/20 text-amber-200'
                            : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Cari nama atau isi ucapan..."
                  aria-label="Cari nama pengirim atau isi ucapan"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-9 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange('')}
                    aria-label="Hapus kata kunci pencarian"
                    className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs font-medium text-slate-600">
              Menampilkan{' '}
              <strong className="font-bold text-slate-900">
                {visibleWishes.length}
              </strong>{' '}
              dari{' '}
              <strong className="font-bold text-slate-900">
                {filteredWishes.length}
              </strong>{' '}
              ucapan
              {isFiltered && filteredWishes.length !== wishes.length
                ? ` (total ${wishes.length} ucapan)`
                : ''}
            </p>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {visibleWishes.length > 0 ? (
            <>
              {visibleWishes.map((wish) => (
                <WishCard key={wish.id} wish={wish} onNotify={onNotify} />
              ))}

              {remainingCount > 0 && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-white px-6 py-2.5 text-sm font-bold text-primary shadow-sm transition-colors duration-200 hover:border-amber-400 hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span>
                      Muat Lebih Banyak ({Math.min(WISHES_PAGE_SIZE, remainingCount)} dari {remainingCount} lagi)
                    </span>
                    <ChevronDown className="h-4 w-4 text-crimson" />
                  </button>
                </div>
              )}
            </>
          ) : wishes.length > 0 ? (
            <div className="rounded-2xl border border-dashed border-amber-300/80 bg-white/80 p-6 text-center text-slate-600">
              <p className="text-sm font-semibold text-slate-800">
                Tidak ada ucapan yang sesuai dengan filter atau pencarian Anda.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-3 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border border-primary/25 bg-primary/5 px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white"
              >
                Tampilkan Semua Ucapan
              </button>
            </div>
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
          churchName={resolvedChurchName}
          onClose={handleCloseThankYou}
        />
      )}
    </section>
  );
};

export default WishesSection;
