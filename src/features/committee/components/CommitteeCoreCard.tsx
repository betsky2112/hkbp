import React from 'react';
import type { CoreCommitteeMember } from '~types/natal';

export interface CommitteeCoreCardProps {
  member: CoreCommitteeMember;
  accentVariant: 'primary' | 'crimson';
}

/**
 * Memoized core committee card with stable hover border feedback (no layout shift).
 */
export const CommitteeCoreCard: React.FC<CommitteeCoreCardProps> = React.memo(
  ({ member, accentVariant }) => {
    const barClass =
      accentVariant === 'primary'
        ? 'bg-gradient-to-r from-primary to-gold'
        : 'bg-gradient-to-r from-crimson to-gold';

    return (
      <div className="relative overflow-hidden rounded-2xl border border-amber-300/75 bg-white p-4 shadow-card transition-colors duration-200 hover:border-amber-500">
        <div
          className={`absolute inset-x-0 top-0 h-1 ${barClass}`}
          aria-hidden="true"
        />
        <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900">
          {member.role}
        </span>
        <p className="mt-2 font-serif text-base font-bold text-primary sm:text-lg">
          {member.name}
        </p>
        {member.cityOrOrigin && (
          <p className="mt-0.5 text-xs text-slate-600">{member.cityOrOrigin}</p>
        )}
      </div>
    );
  },
);

CommitteeCoreCard.displayName = 'CommitteeCoreCard';

export default CommitteeCoreCard;
