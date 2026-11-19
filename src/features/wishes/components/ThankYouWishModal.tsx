'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, HeartHandshake, Share2, Sparkles, X } from 'lucide-react';
import type { AttendanceStatus } from '~types/natal';
import { BethlehemStarMark } from '~components/ui';

export interface ThankYouWishModalProps {
  isOpen: boolean;
  donorName: string;
  attendance: AttendanceStatus;
  churchName: string;
  onClose: () => void;
}

/**
 * Inspiring, heart-touching modal shown immediately after a guest submits their prayer/RSVP.
 */
export const ThankYouWishModal: React.FC<ThankYouWishModalProps> = ({
  isOpen,
  donorName,
  attendance,
  churchName,
  onClose,
}) => {
  if (!isOpen) {
    return null;
  }

  const isAttending = attendance === 'hadir';
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const originFallback =
    typeof window !== 'undefined' ? window.location.origin : '';
  const invitationUrl = (configuredSiteUrl || originFallback).replace(/\/+$/, '');

  const baseShareText = `Syalom! Saya telah menyampaikan doa & ucapan untuk Perayaan Natal Remaja dan Naposobulung ${churchName}. Mari hadir dan saling mendoakan! ✨`;
  const shareText = invitationUrl
    ? `${baseShareText}\n\nBuka undangan digital:\n${invitationUrl}`
    : baseShareText;
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Ucapan Terima Kasih Buku Tamu Natal"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.24 }}
          className="parchment-card relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-300/80 p-6 text-center text-slate-900 shadow-2xl sm:p-7"
        >
          <div
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-600 via-amber-400 to-crimson"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela ucapan terima kasih"
            className="absolute right-3.5 top-3.5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center">
            <BethlehemStarMark className="mb-1" />

            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-100/90 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              Doa & Ucapan Berhasil Terkirim
            </span>

            <h3 className="font-serif text-2xl font-bold text-primary sm:text-3xl">
              Mauliate, {donorName || 'Saudara/i Terkasih'}!
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
              {isAttending
                ? 'Puji Tuhan! Kehadiran dan sukacita Saudara/i akan melengkapi kehangatan perayaan Natal kita.'
                : 'Terima kasih atas doa tulus dan dukungan kasih Saudara/i bagi keluarga besar Remaja dan Naposobulung.'}
            </p>

            <div className="my-4 w-full rounded-2xl border border-amber-300/60 bg-amber-50/70 p-4">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                <HeartHandshake className="h-4 w-4 text-crimson" />
                <span>Status Kehadiran</span>
              </div>
              <p className="mt-1 font-serif text-base font-bold text-primary">
                {isAttending ? 'Terkonfirmasi: Siap Hadir Bersama' : 'Terkonfirmasi: Mendukung dalam Doa'}
              </p>
              <p className="mt-2 border-t border-amber-200/70 pt-2 font-serif text-xs italic text-slate-600 sm:text-sm">
                &ldquo;Damai sejahtera Kristus memerintah dalam hatimu, karena untuk itulah kamu telah dipanggil menjadi satu tubuh.&rdquo;
                <span className="mt-0.5 block font-sans text-[11px] font-bold not-italic text-crimson">
                  Kolose 3 : 15
                </span>
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:flex-row">
              <a
                href={waShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors duration-200 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:text-sm"
              >
                <Share2 className="h-4 w-4" />
                <span>Bagikan ke WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary/25 bg-white px-4 py-2.5 text-xs font-bold text-primary transition-colors duration-200 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>Lanjut Lihat Buku Tamu</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ThankYouWishModal;
