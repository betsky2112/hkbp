'use client';

import React from 'react';
import { Users } from 'lucide-react';
import type { CommitteeConfig, EventScheduleConfig } from '~types/natal';
import { MinimalPineCorner, UlosDivider } from '~components/ui';
import { CommitteeCoreCard } from './CommitteeCoreCard';
import { CommitteeAccordion } from './CommitteeAccordion';

export interface CommitteeSectionProps {
  event: EventScheduleConfig;
  committee: CommitteeConfig;
}

/**
 * Intro Christmas letter for Naposobulung Pangaranto and full committee structure.
 */
export const CommitteeSection: React.FC<CommitteeSectionProps> = ({
  event,
  committee,
}) => {
  return (
    <section
      id="panitia"
      className="paper-surface scroll-mt-24 px-4 py-12 text-slate-900 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-2xl lg:max-w-3xl">
        {/* Kata Pengantar */}
        <div className="parchment-card relative overflow-hidden rounded-3xl border border-amber-300/75 p-6 shadow-sacred sm:p-8">
          <div
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-crimson via-gold to-emerald-700"
            aria-hidden="true"
          />
          <MinimalPineCorner
            flip
            className="absolute -right-1 -top-1 h-12 w-12 opacity-65"
          />

          <UlosDivider label="Kata Pengantar" />
          <h2 className="mt-2 text-center font-serif text-2xl font-bold text-crimson sm:text-3xl">
            {event.greetingTitle}
          </h2>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-800">
            {event.introParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Susunan Panitia */}
        <div className="mt-12">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-primary/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Users className="h-3.5 w-3.5 text-crimson" />
              Struktur Kepanitiaan
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
              {committee.termTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Panitia Pelaksana Inti & Seksi-Seksi Naposobulung Huria
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 sm:gap-4">
            {committee.core.map((member, index) => (
              <CommitteeCoreCard
                key={member.role}
                member={member}
                accentVariant={index % 2 === 0 ? 'primary' : 'crimson'}
              />
            ))}
          </div>

          <CommitteeAccordion sections={committee.sections} />
        </div>
      </div>
    </section>
  );
};

export default CommitteeSection;
