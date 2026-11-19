'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Heart, MapPin, Sparkles } from 'lucide-react';
import type { WishEntry } from '~types/natal';
import { wishesApi } from '../api/wishesApi';

export interface WishCardProps {
  wish: WishEntry;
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
export const WishCard: React.FC<WishCardProps> = React.memo(({ wish }) => {
  const isAttending = wish.attendance === 'hadir';

  const [aminCount, setAminCount] = useState<number>(wish.aminCount ?? 0);
  const [hasSaidAmin, setHasSaidAmin] = useState(false);

  const [loveCount, setLoveCount] = useState<number>(wish.loveCount ?? 0);
  const [hasLoved, setHasLoved] = useState(false);

  useEffect(() => {
    setAminCount(wish.aminCount ?? 0);
    setLoveCount(wish.loveCount ?? 0);
  }, [wish.aminCount, wish.loveCount]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem(`nhkbp_reaction_v2_${wish.id}`);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as { amin?: boolean; love?: boolean };
          if (parsed.amin) {
            setHasSaidAmin(true);
          }
          if (parsed.love) {
            setHasLoved(true);
          }
        } catch {
          // ignore corrupted localstorage
        }
      }
    }
  }, [wish.id]);

  const handleToggleAmin = useCallback(async (): Promise<void> => {
    if (hasSaidAmin) {
      return;
    }
    setHasSaidAmin(true);
    setAminCount((c) => c + 1);

    if (typeof window !== 'undefined') {
      const key = `nhkbp_reaction_v2_${wish.id}`;
      const existing = window.localStorage.getItem(key);
      const parsed = existing ? (JSON.parse(existing) as Record<string, boolean>) : {};
      parsed.amin = true;
      window.localStorage.setItem(key, JSON.stringify(parsed));
    }

    try {
      const res = await wishesApi.react(wish.id, 'amin');
      if (typeof res.wish?.aminCount === 'number') {
        setAminCount(res.wish.aminCount);
      }
    } catch {
      // Optimistic reaction remains visible if network drops momentarily.
    }
  }, [hasSaidAmin, wish.id]);

  const handleToggleLove = useCallback(async (): Promise<void> => {
    if (hasLoved) {
      return;
    }
    setHasLoved(true);
    setLoveCount((c) => c + 1);

    if (typeof window !== 'undefined') {
      const key = `nhkbp_reaction_v2_${wish.id}`;
      const existing = window.localStorage.getItem(key);
      const parsed = existing ? (JSON.parse(existing) as Record<string, boolean>) : {};
      parsed.love = true;
      window.localStorage.setItem(key, JSON.stringify(parsed));
    }

    try {
      const res = await wishesApi.react(wish.id, 'love');
      if (typeof res.wish?.loveCount === 'number') {
        setLoveCount(res.wish.loveCount);
      }
    } catch {
      // Optimistic reaction remains visible if network drops momentarily.
    }
  }, [hasLoved, wish.id]);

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
          onClick={() => void handleToggleAmin()}
          aria-label={hasSaidAmin ? 'Sudah mengaminkan doa ini' : 'Aminkan doa ini'}
          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            hasSaidAmin
              ? 'border border-amber-400 bg-amber-100 text-amber-950 font-bold'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-300 hover:bg-amber-50/70'
          }`}
        >
          <Sparkles className={`h-3.5 w-3.5 ${hasSaidAmin ? 'text-amber-600' : 'text-slate-400'}`} />
          <span>Amin</span>
          <span className="font-bold tabular-nums">({aminCount})</span>
        </button>

        <button
          type="button"
          onClick={() => void handleToggleLove()}
          aria-label={hasLoved ? 'Sudah memberi tanda kasih' : 'Beri tanda kasih'}
          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson ${
            hasLoved
              ? 'border border-rose-300 bg-rose-50 text-crimson font-bold'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-300 hover:bg-rose-50/70'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${hasLoved ? 'fill-crimson text-crimson' : 'text-slate-400'}`} />
          <span>Kasih</span>
          <span className="font-bold tabular-nums">({loveCount})</span>
        </button>
      </div>
    </article>
  );
});

WishCard.displayName = 'WishCard';

export default WishCard;
