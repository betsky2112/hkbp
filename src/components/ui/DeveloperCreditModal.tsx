'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Code2, Heart, MessageSquareHeart, Sparkles, X } from 'lucide-react';
import { natalConfig } from '@/data/natal-config';
import { normalizeIndonesianPhone } from '@/lib/formatters';
import { BethlehemStarMark } from './ChristmasDecorations';

export interface DeveloperCreditModalProps {
  isOpen: boolean;
  churchName: string;
  phoneNumber?: string;
  onClose: () => void;
}

/**
 * Elegant appreciation modal providing a way for guests and church members
 * to express gratitude directly to the developer and creative media team.
 */
export const DeveloperCreditModal: React.FC<DeveloperCreditModalProps> = ({
  isOpen,
  churchName,
  phoneNumber,
  onClose,
}) => {
  if (!isOpen) {
    return null;
  }

  const appreciationMessage = [
    `Syalom Developer & Tim Media ${churchName}!`,
    '',
    'Saya ingin mengapresiasi website Undangan & Buku Tamu Digital Natal yang sangat indah, nyaman di mata, dan mudah digunakan. Terima kasih banyak atas karya dan pelayanan terbaiknya untuk gereja kita! Kiranya Tuhan Yesus senantiasa memberkati karya dan pelayanan rekan-rekan semua.',
  ].join('\n');

  const resolvedPhone = normalizeIndonesianPhone(
    phoneNumber || natalConfig.donation.whatsapp.phoneNumber,
  );
  const waAppreciationUrl = `https://wa.me/${resolvedPhone}?text=${encodeURIComponent(
    appreciationMessage,
  )}`;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Apresiasi Tim Pengembang Website Natal"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.22 }}
          className="parchment-card relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-300/80 p-6 text-center text-slate-900 shadow-2xl sm:p-7"
        >
          <div
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-gold to-crimson"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela apresiasi"
            className="absolute right-3.5 top-3.5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center">
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Code2 className="h-6 w-6 text-crimson" />
            </div>

            <BethlehemStarMark className="mb-1 scale-90" />

            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-100/90 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Dedikasi Pelayanan Digital
            </span>

            <h3 className="font-serif text-2xl font-bold text-primary sm:text-3xl">
              Dirancang dengan Cinta & Doa
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
              Website Undangan & Buku Tamu Digital ini dipersembahkan secara sukarela oleh Tim Media & Kreatif Remaja dan Naposobulung {churchName} demi mendukung persekutuan yang transparan, hangat, dan penuh sukacita Natal.
            </p>

            <div className="my-4 w-full rounded-2xl border border-amber-200/90 bg-amber-50/70 p-4 text-left">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                <Heart className="h-4 w-4 fill-crimson text-crimson" />
                <span>Pesan Pengembang</span>
              </div>
              <p className="mt-1.5 font-serif text-xs italic leading-relaxed text-slate-800 sm:text-sm">
                &ldquo;Segala kemuliaan hanya bagi Tuhan Allah di tempat yang mahatinggi. Semoga website ini mempermudah langkah setiap jemaat dan perantau untuk saling menyapa dan merayakan kasih Kristus bersama.&rdquo;
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5">
              <a
                href={waAppreciationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:text-base"
              >
                <MessageSquareHeart className="h-4 w-4 text-amber-300" />
                <span>Kirim Apresiasi ke Tim Pengembang (WhatsApp)</span>
              </a>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DeveloperCreditModal;
