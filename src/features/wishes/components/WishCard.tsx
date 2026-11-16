import React from 'react';
import { MapPin } from 'lucide-react';
import type { WishEntry } from '~types/natal';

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
 * Memoized guestbook entry card displaying sender identity, domisili, RSVP badge, and blessing.
 */
export const WishCard: React.FC<WishCardProps> = React.memo(({ wish }) => {
  const isAttending = wish.attendance === 'hadir';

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
    </article>
  );
});

WishCard.displayName = 'WishCard';

export default WishCard;
