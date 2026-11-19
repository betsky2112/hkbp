'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { CommitteeSection as CommitteeSectionType } from '~types/natal';

export interface CommitteeAccordionProps {
  sections: CommitteeSectionType[];
}

/**
 * Mobile-friendly accordion list for committee divisions with 44px+ touch targets.
 */
export const CommitteeAccordion: React.FC<CommitteeAccordionProps> = ({
  sections,
}) => {
  const hasAnyMembers = useMemo(
    () => sections.some((sec) => sec.members && sec.members.length > 0),
    [sections],
  );

  const [openSectionIds, setOpenSectionIds] = useState<Record<string, boolean>>(
    () => {
      const firstId = sections[0]?.id;
      return firstId ? { [firstId]: true } : {};
    },
  );

  const toggleSection = useCallback((id: string): void => {
    setOpenSectionIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const allExpanded = useMemo(
    () => sections.every((sec) => Boolean(openSectionIds[sec.id])),
    [openSectionIds, sections],
  );

  const toggleAllSections = useCallback((): void => {
    if (allExpanded) {
      setOpenSectionIds({});
      return;
    }
    const next: Record<string, boolean> = {};
    for (const sec of sections) {
      next[sec.id] = true;
    }
    setOpenSectionIds(next);
  }, [allExpanded, sections]);

  if (!hasAnyMembers) {
    return (
      <div className="mt-6 rounded-3xl border border-amber-300/70 bg-white p-4 shadow-card sm:p-6">
        <div className="mb-4 border-b border-amber-100 pb-3 text-center sm:text-left">
          <h3 className="font-serif text-lg font-bold text-primary">
            Koordinator Seksi Kepanitiaan
          </h3>
          <p className="text-xs text-slate-500">
            Penanggung jawab tiap bidang seksi pelayanan Natal Remaja &amp; Naposobulung
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sections.map((section, index) => {
            const isLastOdd =
              sections.length % 2 === 1 && index === sections.length - 1;
            return (
              <div
                key={section.id}
                className={`flex items-center gap-3.5 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 transition-colors hover:bg-amber-50/80 ${
                  isLastOdd ? 'sm:col-span-2' : ''
                }`}
              >
                <span
                  className="h-10 w-1.5 shrink-0 rounded-full bg-crimson"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-primary sm:text-base">
                    {section.name}
                  </p>
                  <p className="text-xs text-slate-600 sm:text-sm">
                    Koordinator:{' '}
                    <strong className="font-semibold text-slate-900">
                      {section.coordinator}
                    </strong>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-3xl border border-amber-300/70 bg-white p-4 shadow-card sm:p-6">
      <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-amber-100 pb-3">
        <h3 className="font-serif text-lg font-bold text-primary">
          Daftar Seksi Kepanitiaan
        </h3>
        <button
          type="button"
          onClick={toggleAllSections}
          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-primary/5 px-4 text-xs font-bold text-primary transition-colors duration-200 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
        >
          {allExpanded ? 'Tutup Semua' : 'Buka Semua'}
        </button>
      </div>

      <div className="space-y-2.5">
        {sections.map((section) => {
          const isOpen = Boolean(openSectionIds[section.id]);
          return (
            <div
              key={section.id}
              className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                isOpen
                  ? 'border-amber-400/80 bg-amber-50/40'
                  : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                aria-expanded={isOpen}
                className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-200 hover:bg-amber-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-7 w-1 rounded-full transition-colors duration-200 ${
                      isOpen ? 'bg-crimson' : 'bg-primary/35'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-primary sm:text-base">
                      {section.name}
                    </p>
                    <p className="text-xs text-slate-600 sm:text-sm">
                      Koordinator: {section.coordinator}
                      {section.members && section.members.length > 0
                        ? ` (${section.members.length} orang)`
                        : ''}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-crimson transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <ul className="grid grid-cols-1 gap-2 border-t border-amber-200/60 bg-white px-4 py-3.5 text-sm text-slate-700 sm:grid-cols-2 sm:text-base">
                      {(section.members ?? []).map((person) => (
                        <li
                          key={person}
                          className="flex items-center gap-2.5 py-0.5"
                        >
                          <span className="h-2 w-2 shrink-0 rounded-full bg-crimson" />
                          <span>{person}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CommitteeAccordion;
