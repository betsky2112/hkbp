'use client';

import React from 'react';
import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';
import type { EndorsementConfig } from '~types/natal';
import { SignatureBlock } from './SignatureBlock';

export interface EndorsementSectionProps {
  endorsement: EndorsementConfig;
  churchName: string;
}

const GoldCornerFlourish: React.FC<{ positionClass: string }> = ({
  positionClass,
}) => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 32 32"
    fill="none"
    className={`pointer-events-none absolute text-amber-600/55 ${positionClass}`}
    aria-hidden="true"
  >
    <path
      d="M3 29V9C3 5.686 5.686 3 9 3H29"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle cx="9" cy="9" r="2.2" fill="currentColor" />
  </svg>
);

/**
 * Official Digital Endorsement Sheet ("Lembar Pengesahan") strictly maintaining a 2-column
 * left-right grid at all mobile and desktop viewport widths.
 */
export const EndorsementSection: React.FC<EndorsementSectionProps> = ({
  endorsement,
  churchName,
}) => {
  return (
    <section
      id="pengesahan"
      className="scroll-mt-24 bg-gradient-to-b from-[#FFFDF9] to-[#F8FAFC] px-3 py-14 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-2xl lg:max-w-3xl">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800/20 bg-emerald-900/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            Legalitas & Keabsahan Resmi
          </span>
          <h2 className="mt-2.5 font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
            Lembar Pengesahan Digital
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Diketahui oleh Paniroi Remaja, Paniroi Naposo, dan Pendeta {churchName}
          </p>
        </div>

        {/* Official Parchment Sheet */}
        <div className="parchment-card relative overflow-hidden rounded-3xl border-2 border-amber-500/45 p-4 shadow-sacred sm:p-8">
          <div className="pointer-events-none absolute inset-2.5 rounded-2xl border border-amber-400/35" />
          <GoldCornerFlourish positionClass="left-4 top-4" />
          <GoldCornerFlourish positionClass="right-4 top-4 rotate-90" />
          <GoldCornerFlourish positionClass="bottom-4 left-4 -rotate-90" />
          <GoldCornerFlourish positionClass="bottom-4 right-4 rotate-180" />

          {/* Subtle Watermark Cross */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.035]"
            aria-hidden="true"
          >
            <svg width="190" height="228" viewBox="0 0 200 240" fill="#1E3A8A">
              <rect x="84" y="16" width="32" height="208" rx="4" />
              <rect x="28" y="68" width="144" height="32" rx="4" />
            </svg>
          </div>

          {/* Semi-transparent Official Stamp */}
          <div
            className="pointer-events-none absolute left-1/2 top-[56%] z-10 -translate-x-1/2 -translate-y-1/2 select-none opacity-60 mix-blend-multiply sm:top-[58%]"
            aria-hidden="true"
          >
            <Image
              src={endorsement.stampImage}
              alt="Stempel Resmi Panitia Natal Naposobulung HKBP"
              width={136}
              height={136}
              className="h-24 w-24 object-contain sm:h-32 sm:w-32"
            />
          </div>

          <div className="relative z-20 px-1 sm:px-2">
            <p className="text-right text-xs font-semibold text-slate-600">
              {endorsement.locationAndDate}
            </p>

            <div className="mt-3 text-center">
              <p className="text-sm font-semibold text-slate-700">
                {endorsement.topHeading}
              </p>
              <p className="font-serif text-base font-bold text-primary">
                {endorsement.topSubheading}
              </p>
            </div>

            {/* Row 1: Ketua BPH Naposo di kiri, Panitia (Ketua & Sekretaris) di kanan */}
            {endorsement.ketuaBph ? (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-12 sm:gap-6">
                {/* Left: Ketua BPH Naposo (Gabriel Tampubolon) */}
                <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-300/40 bg-white/70 p-2.5 shadow-sm sm:col-span-5 sm:p-4">
                  <p className="mb-2 text-center text-[10px] font-extrabold uppercase tracking-wider text-slate-500 sm:text-xs">
                    BPH Naposobulung
                  </p>
                  <SignatureBlock signatory={endorsement.ketuaBph} />
                </div>

                {/* Right: Panitia Pelaksana (Ketua & Sekretaris) */}
                <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-300/40 bg-white/70 p-2.5 shadow-sm sm:col-span-7 sm:p-4">
                  <p className="mb-2 text-center text-[10px] font-extrabold uppercase tracking-wider text-slate-500 sm:text-xs">
                    Panitia Pelaksana
                  </p>
                  <div className="flex w-full flex-col gap-3 sm:grid sm:grid-cols-2 sm:gap-4">
                    <SignatureBlock signatory={endorsement.ketua} />
                    <SignatureBlock signatory={endorsement.sekretaris} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-8">
                <SignatureBlock signatory={endorsement.ketua} />
                <SignatureBlock signatory={endorsement.sekretaris} />
              </div>
            )}

            <div className="mt-7 border-t border-dashed border-amber-400/70 pt-5 text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-crimson sm:text-sm">
                {endorsement.middleHeading}
              </p>
            </div>

            {/* Row 2: TTD Pendeta di kiri, Paniroi Remaja & Paniroi Naposo di kanan */}
            {endorsement.paniroiRemaja && endorsement.paniroiNaposo ? (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-12 sm:gap-6">
                {/* Left: Pendeta Resort */}
                <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-300/40 bg-white/70 p-2.5 shadow-sm sm:col-span-5 sm:p-4">
                  <p className="mb-2 text-center text-[10px] font-extrabold uppercase tracking-wider text-slate-500 sm:text-xs">
                    Pendeta Resort
                  </p>
                  <SignatureBlock signatory={endorsement.pendeta} />
                </div>

                {/* Right: Paniroi Remaja & Paniroi Naposo */}
                <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-300/40 bg-white/70 p-2.5 shadow-sm sm:col-span-7 sm:p-4">
                  <p className="mb-2 text-center text-[10px] font-extrabold uppercase tracking-wider text-slate-500 sm:text-xs">
                    Paniroi / Pembina
                  </p>
                  <div className="flex w-full flex-col gap-3 sm:grid sm:grid-cols-2 sm:gap-4">
                    <SignatureBlock signatory={endorsement.paniroiRemaja} />
                    <SignatureBlock signatory={endorsement.paniroiNaposo} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-8">
                <SignatureBlock signatory={endorsement.pendeta} />
                <SignatureBlock signatory={endorsement.paniroi ?? endorsement.ketua} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default EndorsementSection;
