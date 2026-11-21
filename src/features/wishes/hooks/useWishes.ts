'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { WishEntry } from '~types/natal';
import {
  wishesApi,
  type CreateWishPayload,
  type WishStatsSummary,
} from '../api/wishesApi';

interface UseWishesResult {
  wishes: WishEntry[];
  stats: WishStatsSummary;
  isSubmitting: boolean;
  errorText: string | null;
  submitWish: (payload: CreateWishPayload) => Promise<boolean>;
}

/**
 * Manages Christmas guestbook state, attendance counters, and API submission lifecycle.
 */
export function useWishes(
  initialWishes: WishEntry[],
  onNotify: (message: string) => void,
): UseWishesResult {
  const [wishes, setWishes] = useState<WishEntry[]>(initialWishes);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    setWishes(initialWishes);
  }, [initialWishes]);

  const stats = useMemo<WishStatsSummary>(() => {
    let hadirCount = 0;
    let belumBisaCount = 0;
    for (const item of wishes) {
      if (item.attendance === 'hadir') {
        hadirCount += 1;
      } else {
        belumBisaCount += 1;
      }
    }
    return { total: wishes.length, hadirCount, belumBisaCount };
  }, [wishes]);

  const submitWish = useCallback(
    async (payload: CreateWishPayload): Promise<boolean> => {
      setErrorText(null);
      setIsSubmitting(true);

      try {
        const result = await wishesApi.create(payload);
        setWishes((prev) => [result.wish, ...prev]);
        onNotify('Terima kasih! Ucapan, doa & konfirmasi Anda telah tercatat.');
        return true;
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Koneksi terganggu. Silakan coba kirim ulang beberapa saat lagi.';
        setErrorText(message);
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [onNotify],
  );

  return { wishes, stats, isSubmitting, errorText, submitWish };
}
