'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, MapPin, Sparkles } from 'lucide-react';
import type { WishEntry, WishReactionType } from '~types/natal';
import { wishesApi } from '../api/wishesApi';

export interface WishCardProps {
  wish: WishEntry;
  onNotify?: (message: string) => void;
}

interface StoredReactionState {
  amin?: boolean;
  love?: boolean;
}

function getReactionStorageKey(wishId: string): string {
  return `nhkbp_reaction_v2_${wishId}`;
}

function readStoredReactionState(wishId: string): StoredReactionState {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(getReactionStorageKey(wishId));
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return {};
    }
    const record = parsed as Record<string, unknown>;
    return {
      amin: record.amin === true,
      love: record.love === true,
    };
  } catch {
    return {};
  }
}

function writeStoredReactionState(
  wishId: string,
  nextState: StoredReactionState,
): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const key = getReactionStorageKey(wishId);
    if (!nextState.amin && !nextState.love) {
      window.localStorage.removeItem(key);
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota / private-browsing errors cleanly.
  }
}

function formatWishDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'NH';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/**
 * Memoized guestbook entry card with sender identity, domisili, RSVP badge,
 * and interactive "Amin 🙏" and "Kasih ❤️" community reactions persisted to Supabase.
 */
export const WishCard: React.FC<WishCardProps> = React.memo(
  ({ wish, onNotify }) => {
    const isAttending = wish.attendance === 'hadir';
    const serverAminCount = wish.aminCount ?? 0;
    const serverLoveCount = wish.loveCount ?? 0;

    const [aminCount, setAminCount] = useState<number>(serverAminCount);
    const [hasSaidAmin, setHasSaidAmin] = useState(false);
    const [isSubmittingAmin, setIsSubmittingAmin] = useState(false);

    const [loveCount, setLoveCount] = useState<number>(serverLoveCount);
    const [hasLoved, setHasLoved] = useState(false);
    const [isSubmittingLove, setIsSubmittingLove] = useState(false);
    const sessionConfirmedRef = useRef<{ amin: boolean; love: boolean }>({
      amin: false,
      love: false,
    });

    useEffect(() => {
      setAminCount(serverAminCount);
      setLoveCount(serverLoveCount);
    }, [serverAminCount, serverLoveCount]);

    useEffect(() => {
      const stored = readStoredReactionState(wish.id);
      // Self-heal stale optimistic localStorage flags if server counter is still 0
      // (e.g., from a previous failed network/DB write) so user can retry cleanly.
      const validAmin =
        sessionConfirmedRef.current.amin ||
        (Boolean(stored.amin) && serverAminCount > 0);
      const validLove =
        sessionConfirmedRef.current.love ||
        (Boolean(stored.love) && serverLoveCount > 0);

      setHasSaidAmin(validAmin);
      setHasLoved(validLove);

      if (Boolean(stored.amin) !== validAmin || Boolean(stored.love) !== validLove) {
        writeStoredReactionState(wish.id, {
          amin: validAmin,
          love: validLove,
        });
      }
    }, [wish.id, serverAminCount, serverLoveCount]);

    const handleReact = useCallback(
      async (type: WishReactionType): Promise<void> => {
        const isAmin = type === 'amin';
        if (
          isAmin ? hasSaidAmin || isSubmittingAmin : hasLoved || isSubmittingLove
        ) {
          return;
        }

        const prevCount = isAmin ? aminCount : loveCount;
        if (isAmin) {
          setIsSubmittingAmin(true);
          setHasSaidAmin(true);
          setAminCount((c) => c + 1);
        } else {
          setIsSubmittingLove(true);
          setHasLoved(true);
          setLoveCount((c) => c + 1);
        }

        try {
          const res = await wishesApi.react(wish.id, type);
          const serverValue = isAmin
            ? res.wish?.aminCount
            : res.wish?.loveCount;

          if (typeof serverValue === 'number') {
            if (isAmin) {
              setAminCount(serverValue);
            } else {
              setLoveCount(serverValue);
            }
          }

          const currentStored = readStoredReactionState(wish.id);
          sessionConfirmedRef.current[type] = true;
          writeStoredReactionState(wish.id, {
            ...currentStored,
            [type]: true,
          });
        } catch (err) {
          // Roll back optimistic UI and keep localStorage unlocked so user can retry.
          if (isAmin) {
            setHasSaidAmin(false);
            setAminCount(prevCount);
          } else {
            setHasLoved(false);
            setLoveCount(prevCount);
          }
          const msg =
            err instanceof Error && err.message
              ? err.message
              : 'Gagal menyimpan reaksi. Silakan coba lagi.';
          onNotify?.(msg);
        } finally {
          if (isAmin) {
            setIsSubmittingAmin(false);
          } else {
            setIsSubmittingLove(false);
          }
        }
      },
      [
        aminCount,
        hasLoved,
        hasSaidAmin,
        isSubmittingAmin,
        isSubmittingLove,
        loveCount,
        onNotify,
        wish.id,
      ],
    );

    return (
      <article className="rounded-2xl border border-amber-200/90 bg-white p-4 shadow-sm transition-colors duration-200 hover:border-amber-400 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-amber-300/75 text-xs font-bold text-amber-50 ${
                isAttending
                  ? 'bg-gradient-to-br from-emerald-700 to-emerald-900'
                  : 'bg-gradient-to-br from-primary to-crimson'
              }`}
            >
              {getInitials(wish.name)}
            </div>
            <div>
              <p className="text-base font-bold text-slate-900">{wish.name}</p>
              <p className="flex items-center gap-1 text-xs text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-crimson" />
                <span>{wish.domisili}</span>
                {wish.createdAt && <span>• {formatWishDate(wish.createdAt)}</span>}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
              isAttending
                ? 'bg-emerald-100 text-emerald-900'
                : 'bg-amber-100 text-crimson'
            }`}
          >
            {isAttending ? 'Hadir' : 'Doa & Dukungan'}
          </span>
        </div>

        <p className="mt-3 border-l-2 border-amber-300/80 pl-3 text-base leading-relaxed text-slate-800">
          {wish.message}
        </p>

        {/* Community Reactions Footer */}
        <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
          <button
            type="button"
            disabled={isSubmittingAmin}
            onClick={() => void handleReact('amin')}
            aria-label={
              hasSaidAmin ? 'Sudah mengaminkan doa ini' : 'Aminkan doa ini'
            }
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait disabled:opacity-75 ${
              hasSaidAmin
                ? 'border border-amber-400 bg-amber-100 font-bold text-amber-950'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-300 hover:bg-amber-50/70'
            }`}
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${
                hasSaidAmin ? 'text-amber-600' : 'text-slate-400'
              }`}
            />
            <span>Amin</span>
            <span className="font-bold tabular-nums">({aminCount})</span>
          </button>

          <button
            type="button"
            disabled={isSubmittingLove}
            onClick={() => void handleReact('love')}
            aria-label={
              hasLoved ? 'Sudah memberi tanda kasih' : 'Beri tanda kasih'
            }
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson disabled:cursor-wait disabled:opacity-75 ${
              hasLoved
                ? 'border border-rose-300 bg-rose-50 font-bold text-crimson'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-300 hover:bg-rose-50/70'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                hasLoved ? 'fill-crimson text-crimson' : 'text-slate-400'
              }`}
            />
            <span>Kasih</span>
            <span className="font-bold tabular-nums">({loveCount})</span>
          </button>
        </div>
      </article>
    );
  },
);

WishCard.displayName = 'WishCard';

export default WishCard;
