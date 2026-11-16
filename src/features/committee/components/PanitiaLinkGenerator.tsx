'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Link2,
  LogOut,
  MessageSquareShare,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import type { EventScheduleConfig, SiteConfig } from '~types/natal';
import { copyTextToClipboard, sanitizeGuestName } from '@/lib/formatters';
import {
  BethlehemStarMark,
  ToastBanner,
  UlosDivider,
} from '~components/ui';
import { PanitiaPinGate } from './PanitiaPinGate';

const SESSION_STORAGE_KEY = 'nhkbp_panitia_unlocked_v1';

export interface PanitiaLinkGeneratorProps {
  site: SiteConfig;
  event: EventScheduleConfig;
}

interface BatchRecipientItem {
  rawName: string;
  cleanName: string;
  inviteUrl: string;
  whatsappUrl: string;
}

function buildInvitationLink(origin: string, guestName: string | null): string {
  const base = origin ? `${origin}/` : '/';
  if (!guestName) {
    return base;
  }
  const params = new URLSearchParams({ to: guestName });
  return `${base}?${params.toString()}`;
}

function buildWhatsAppMessage(
  churchName: string,
  event: EventScheduleConfig,
  guestName: string | null,
  inviteUrl: string,
): string {
  const greeting = guestName
    ? `Syalom & Horas, *${guestName}*!`
    : 'Syalom & Horas, Bapak/Ibu & Saudara/i Terkasih!';

  return [
    greeting,
    '',
    `Dengan penuh sukacita Natal, kami Panitia Natal Remaja dan Naposobulung *${churchName}* mengundang Bapak/Ibu & Saudara/i serta memohon dukungan doa & kasih melalui Undangan Digital Resmi berikut:`,
    '',
    inviteUrl,
    '',
    `Jadwal Ibadah & Perayaan: ${event.dayDateDisplay} (${event.timeDisplay})`,
    `Tempat: ${event.venueName}`,
    '',
    'Kiranya damai dan sukacita Kristus senantiasa menyertai kita semua. Horas!',
  ].join('\n');
}

/**
 * Dedicated Committee Portal (/panitia) protected by PIN for generating and broadcasting
 * personalized `?to=` invitation links via WhatsApp.
 */
export const PanitiaLinkGenerator: React.FC<PanitiaLinkGeneratorProps> = ({
  site,
  event,
}) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [origin, setOrigin] = useState('http://localhost:3000');
  const [recipientInput, setRecipientInput] = useState('');
  const [batchText, setBatchText] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
      const saved = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved === 'true') {
        setIsUnlocked(true);
      }
    }
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const notify = useCallback((msg: string): void => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  const handleUnlocked = useCallback((): void => {
    setIsUnlocked(true);
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
    }
    notify('Berhasil masuk ke Portal Panitia.');
  }, [notify]);

  const handleLockPortal = useCallback((): void => {
    setIsUnlocked(false);
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, []);

  const cleanedSingleName = useMemo(
    () => sanitizeGuestName(recipientInput),
    [recipientInput],
  );

  const singleInviteUrl = useMemo(
    () => buildInvitationLink(origin, cleanedSingleName),
    [cleanedSingleName, origin],
  );

  const singleWaText = useMemo(
    () =>
      buildWhatsAppMessage(
        site.churchName,
        event,
        cleanedSingleName,
        singleInviteUrl,
      ),
    [cleanedSingleName, event, site.churchName, singleInviteUrl],
  );

  const singleWaUrl = useMemo(
    () => `https://wa.me/?text=${encodeURIComponent(singleWaText)}`,
    [singleWaText],
  );

  const batchItems = useMemo<BatchRecipientItem[]>(() => {
    const lines = batchText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const seen = new Set<string>();
    const results: BatchRecipientItem[] = [];

    for (const raw of lines) {
      const cleanName = sanitizeGuestName(raw);
      if (!cleanName || seen.has(cleanName.toLowerCase())) {
        continue;
      }
      seen.add(cleanName.toLowerCase());
      const inviteUrl = buildInvitationLink(origin, cleanName);
      const waText = buildWhatsAppMessage(
        site.churchName,
        event,
        cleanName,
        inviteUrl,
      );
      results.push({
        rawName: raw,
        cleanName,
        inviteUrl,
        whatsappUrl: `https://wa.me/?text=${encodeURIComponent(waText)}`,
      });
    }

    return results;
  }, [batchText, event, origin, site.churchName]);

  const handleCopy = useCallback(
    async (key: string, text: string, successLabel: string): Promise<void> => {
      const ok = await copyTextToClipboard(text);
      if (ok) {
        setCopiedKey(key);
        notify(successLabel);
        window.setTimeout(() => {
          setCopiedKey((prev) => (prev === key ? null : prev));
        }, 2200);
      } else {
        notify('Gagal menyalin otomatis. Silakan salin secara manual.');
      }
    },
    [notify],
  );

  if (!isUnlocked) {
    return <PanitiaPinGate site={site} onUnlocked={handleUnlocked} />;
  }

  return (
    <div className="paper-surface min-h-screen pb-20 text-slate-900">
      {/* Top Header Bar */}
      <header className="bg-gradient-to-r from-[#0B1536] via-[#172B66] to-[#4A0E1B] px-4 py-6 text-white shadow-lg sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="rounded-full border border-amber-300/60 bg-white/10 p-2">
              <Image
                src={site.logoPath}
                alt={`Logo ${site.churchName}`}
                width={48}
                height={48}
                className="h-11 w-11 object-contain"
              />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Portal Resmi Panitia
              </span>
              <h1 className="mt-0.5 font-serif text-xl font-bold text-white sm:text-2xl">
                Distribusi Undangan Natal
              </h1>
              <p className="text-xs text-blue-100/85 sm:text-sm">
                {site.churchName} • {site.resortName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Halaman Tamu</span>
            </Link>
            <button
              type="button"
              onClick={handleLockPortal}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300/35 bg-rose-950/60 px-3.5 py-2 text-xs font-semibold text-rose-100 transition-colors duration-200 hover:bg-rose-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>Kunci Portal</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
        {/* Card 1: Single Guest Generator */}
        <section className="parchment-card relative overflow-hidden rounded-3xl border border-amber-300/80 p-6 shadow-sacred sm:p-8">
          <div
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-gold to-crimson"
            aria-hidden="true"
          />

          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                <Link2 className="h-3.5 w-3.5 text-crimson" />
                Generator Satuan
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-primary">
                Buat Link Undangan Personal
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Ketik nama lengkap/marga penerima agar tampil otomatis di sampul depan undangan dan kartu pratinjau WhatsApp.
              </p>
            </div>
            <BethlehemStarMark className="hidden sm:flex" />
          </div>

          <div className="mt-5">
            <label
              htmlFor="panitia-guest-name"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Nama Tamu / Naposobulung Pangaranto
            </label>
            <input
              id="panitia-guest-name"
              type="text"
              value={recipientInput}
              onChange={(e) => setRecipientInput(e.target.value)}
              placeholder="Contoh: Budi Sinaga, S.T."
              maxLength={64}
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-medium text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Tautan Personal Siap Bagikan
              </p>
              <a
                href={singleInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-primary underline-offset-4 hover:underline"
              >
                <span>Tes Buka Link</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <p className="mt-1.5 break-all rounded-xl border border-amber-200/80 bg-white px-3.5 py-2.5 font-mono text-xs font-semibold text-primary sm:text-sm">
              {singleInviteUrl}
            </p>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Pratinjau Pesan Pengantar WhatsApp
            </p>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
              {singleWaText}
            </pre>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() =>
                void handleCopy(
                  'single-link',
                  singleInviteUrl,
                  'Link undangan berhasil disalin!',
                )
              }
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors duration-200 hover:bg-hkbp-royal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {copiedKey === 'single-link' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-300" />
                  <span>Link Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Salin Link Saja</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                void handleCopy(
                  'single-wa-text',
                  singleWaText,
                  'Teks lengkap pengantar WhatsApp berhasil disalin!',
                )
              }
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary/25 bg-white px-4 py-2.5 text-sm font-bold text-primary shadow-sm transition-colors duration-200 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {copiedKey === 'single-wa-text' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Pesan Tersalin</span>
                </>
              ) : (
                <>
                  <MessageSquareShare className="h-4 w-4" />
                  <span>Salin Pesan WA</span>
                </>
              )}
            </button>

            <a
              href={singleWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors duration-200 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              <Share2 className="h-4 w-4" />
              <span>Kirim via WhatsApp</span>
            </a>
          </div>
        </section>

        {/* Card 2: Batch List Generator */}
        <section className="mt-8 rounded-3xl border border-amber-300/75 bg-white p-6 shadow-card sm:p-8">
          <UlosDivider label="Generator Daftar Perantau" />

          <div className="mt-2 flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson/10 text-crimson">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-bold text-slate-900 sm:text-2xl">
                Buat Banyak Link Sekaligus
              </h2>
              <p className="text-sm text-slate-600">
                Tempel daftar nama Naposobulung Pangaranto (1 nama per baris) untuk menghasilkan tombol kirim cepat.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="panitia-batch-names"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Daftar Nama Tamu (Satu Nama per Baris)
            </label>
            <textarea
              id="panitia-batch-names"
              rows={4}
              value={batchText}
              onChange={(e) => setBatchText(e.target.value)}
              placeholder={'Budi Sinaga\nSinta Boru Panjaitan\nTogu Simanjuntak'}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {batchItems.length > 0 && (
            <div className="mt-5 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Daftar Siap Kirim ({batchItems.length} Tamu)
              </p>
              {batchItems.map((item) => {
                const copyKey = `batch-${item.cleanName}`;
                const isCopied = copiedKey === copyKey;
                return (
                  <div
                    key={item.cleanName}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-bold text-slate-900">
                        {item.cleanName}
                      </p>
                      <p className="truncate font-mono text-xs text-primary">
                        {item.inviteUrl}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            copyKey,
                            item.inviteUrl,
                            `Link untuk ${item.cleanName} berhasil disalin!`,
                          )
                        }
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-primary/25 bg-white px-3.5 py-2 text-xs font-bold text-primary transition-colors duration-200 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-600" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Salin Link</span>
                          </>
                        )}
                      </button>
                      <a
                        href={item.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white transition-colors duration-200 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                      >
                        <Share2 className="h-4 w-4" />
                        <span>Kirim WA</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <ToastBanner message={toastMessage} />
    </div>
  );
};

export default PanitiaLinkGenerator;
