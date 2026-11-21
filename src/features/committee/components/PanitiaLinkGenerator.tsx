'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  ExternalLink,
  Link2,
  LogOut,
  MessageSquareShare,
  Plus,
  Receipt,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  DonationConfirmationEntry,
  DonationSummaryStats,
  DonationVerificationStatus,
  EventScheduleConfig,
  InvitedGuestEntry,
  SiteConfig,
} from '~types/natal';
import { copyTextToClipboard, sanitizeGuestName } from '@/lib/formatters';
import {
  BethlehemStarMark,
  ToastBanner,
  UlosDivider,
} from '~components/ui';
import { panitiaAuthApi } from '../api/panitiaAuthApi';
import { panitiaDonationsApi } from '../api/panitiaDonationsApi';
import {
  panitiaGuestsApi,
  PanitiaUnauthorizedError,
} from '../api/panitiaGuestsApi';
import { PanitiaDonationsPanel } from './PanitiaDonationsPanel';
import { PanitiaPinGate } from './PanitiaPinGate';

export interface PanitiaLinkGeneratorProps {
  site: SiteConfig;
  event: EventScheduleConfig;
  initialAuthorized?: boolean;
}

interface BatchRecipientItem {
  id?: string;
  rawName: string;
  cleanName: string;
  inviteUrl: string;
  whatsappText: string;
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
  initialAuthorized,
}) => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    initialAuthorized ?? false,
  );
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(
    initialAuthorized === undefined,
  );
  const [origin, setOrigin] = useState('http://localhost:3000');
  const [recipientInput, setRecipientInput] = useState('');
  const [batchText, setBatchText] = useState('');
  const [savedGuests, setSavedGuests] = useState<InvitedGuestEntry[]>([]);
  const [isLoadingGuests, setIsLoadingGuests] = useState(false);
  const [isSavingGuests, setIsSavingGuests] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'guests' | 'donations'>('guests');
  const [donations, setDonations] = useState<DonationConfirmationEntry[]>([]);
  const [donationStats, setDonationStats] = useState<DonationSummaryStats>({
    totalCount: 0,
    pendingCount: 0,
    verifiedCount: 0,
    rejectedCount: 0,
    verifiedAmount: 0,
    pendingAmount: 0,
  });
  const [isLoadingDonations, setIsLoadingDonations] = useState(false);
  const [mutatingDonationId, setMutatingDonationId] = useState<string | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (initialAuthorized !== undefined) {
      setIsUnlocked(initialAuthorized);
      setIsCheckingSession(false);
      return;
    }

    let active = true;
    panitiaAuthApi
      .checkSession()
      .then((authorized) => {
        if (active) {
          setIsUnlocked(authorized);
        }
      })
      .finally(() => {
        if (active) {
          setIsCheckingSession(false);
        }
      });

    return () => {
      active = false;
    };
  }, [initialAuthorized]);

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
    setIsCheckingSession(false);
    notify('Berhasil masuk ke Portal Panitia.');
  }, [notify]);

  const handleLockPortal = useCallback(async (): Promise<void> => {
    await panitiaAuthApi.logout().catch(() => undefined);
    setIsUnlocked(false);
    setSavedGuests([]);
    setDonations([]);
  }, []);

  const handleApiFailure = useCallback(
    (err: unknown, fallbackMessage: string): void => {
      if (err instanceof PanitiaUnauthorizedError) {
        setIsUnlocked(false);
        setSavedGuests([]);
        setDonations([]);
        notify('Sesi panitia telah berakhir. Silakan masukkan PIN kembali.');
        return;
      }
      const msg = err instanceof Error ? err.message : fallbackMessage;
      notify(msg);
    },
    [notify],
  );

  const loadDonations = useCallback(async (): Promise<void> => {
    setIsLoadingDonations(true);
    try {
      const res = await panitiaDonationsApi.list();
      setDonations(res.donations);
      setDonationStats(res.stats);
    } catch (err) {
      handleApiFailure(err, 'Gagal memuat daftar konfirmasi sumbangan.');
    } finally {
      setIsLoadingDonations(false);
    }
  }, [handleApiFailure]);

  useEffect(() => {
    if (!isUnlocked) {
      return;
    }

    let active = true;
    setIsLoadingGuests(true);
    panitiaGuestsApi
      .list()
      .then((res) => {
        if (active) {
          setSavedGuests(res.guests);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          handleApiFailure(
            err,
            'Gagal memuat daftar tamu tersimpan dari database.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingGuests(false);
        }
      });

    void loadDonations();

    return () => {
      active = false;
    };
  }, [handleApiFailure, isUnlocked, loadDonations]);

  const handleUpdateDonationStatus = useCallback(
    async (id: string, status: DonationVerificationStatus): Promise<void> => {
      setMutatingDonationId(id);
      try {
        const res = await panitiaDonationsApi.updateStatus(id, status);
        setDonations(res.donations);
        setDonationStats(res.stats);
        const label =
          status === 'verified'
            ? 'diverifikasi'
            : status === 'rejected'
              ? 'ditandai ditolak'
              : 'dikembalikan ke menunggu';
        notify(`Konfirmasi transfer berhasil ${label}.`);
      } catch (err) {
        handleApiFailure(err, 'Gagal memperbarui status konfirmasi.');
      } finally {
        setMutatingDonationId(null);
      }
    },
    [handleApiFailure, notify],
  );

  const handleDeleteDonation = useCallback(
    async (id: string, donorName: string, code: string): Promise<void> => {
      setMutatingDonationId(id);
      try {
        const res = await panitiaDonationsApi.remove(id);
        setDonations(res.donations);
        setDonationStats(res.stats);
        notify(`Konfirmasi #${code} (${donorName}) dihapus.`);
      } catch (err) {
        handleApiFailure(err, 'Gagal menghapus konfirmasi sumbangan.');
      } finally {
        setMutatingDonationId(null);
      }
    },
    [handleApiFailure, notify],
  );

  const handleSaveSingleGuest = useCallback(async (): Promise<void> => {
    const clean = sanitizeGuestName(recipientInput);
    if (!clean || clean.length < 2) {
      notify('Masukkan nama tamu minimal 2 karakter untuk disimpan.');
      return;
    }

    setIsSavingGuests(true);
    try {
      const res = await panitiaGuestsApi.addBatch([clean]);
      setSavedGuests(res.guests);
      if (res.addedCount > 0) {
        notify(`${clean} berhasil disimpan permanen ke Daftar Tamu!`);
      } else {
        notify(`${clean} sudah ada di Daftar Tamu tersimpan.`);
      }
    } catch (err) {
      handleApiFailure(err, 'Gagal menyimpan nama tamu.');
    } finally {
      setIsSavingGuests(false);
    }
  }, [handleApiFailure, notify, recipientInput]);

  const handleSaveBatchGuests = useCallback(async (): Promise<void> => {
    const lines = batchText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      notify('Tempel atau ketik minimal 1 nama tamu pada kolom daftar.');
      return;
    }

    setIsSavingGuests(true);
    try {
      const res = await panitiaGuestsApi.addBatch(lines);
      setSavedGuests(res.guests);
      setBatchText('');
      if (res.addedCount > 0) {
        notify(
          `Berhasil menyimpan ${res.addedCount} tamu baru ke database permanen!`,
        );
      } else {
        notify('Semua nama tersebut sudah tercatat di Daftar Tamu.');
      }
    } catch (err) {
      handleApiFailure(err, 'Gagal menyimpan daftar tamu ke database.');
    } finally {
      setIsSavingGuests(false);
    }
  }, [batchText, handleApiFailure, notify]);

  const handleDeleteGuest = useCallback(
    async (guestId: string, guestName: string): Promise<void> => {
      setDeletingId(guestId);
      try {
        const res = await panitiaGuestsApi.remove(guestId);
        setSavedGuests(res.guests);
        notify(`${guestName} dihapus dari Daftar Tamu.`);
      } catch (err) {
        handleApiFailure(err, 'Gagal menghapus tamu.');
      } finally {
        setDeletingId(null);
      }
    },
    [handleApiFailure, notify],
  );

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

  const savedGuestItems = useMemo<BatchRecipientItem[]>(() => {
    const query = searchQuery.trim().toLowerCase();
    return savedGuests
      .filter((guest) =>
        query ? guest.name.toLowerCase().includes(query) : true,
      )
      .map((guest) => {
        const inviteUrl = buildInvitationLink(origin, guest.name);
        const whatsappText = buildWhatsAppMessage(
          site.churchName,
          event,
          guest.name,
          inviteUrl,
        );
        return {
          id: guest.id,
          rawName: guest.name,
          cleanName: guest.name,
          inviteUrl,
          whatsappText,
          whatsappUrl: `https://wa.me/?text=${encodeURIComponent(whatsappText)}`,
        };
      });
  }, [event, origin, savedGuests, searchQuery, site.churchName]);

  const unsavedDraftCount = useMemo<number>(() => {
    return batchText
      .split(/\r?\n/)
      .map((line) => sanitizeGuestName(line))
      .filter((name): name is string => Boolean(name && name.length >= 2)).length;
  }, [batchText]);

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

  if (isCheckingSession) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-gradient-to-b from-[#0B1536] via-[#172B66] to-[#4A0E1B] px-4 text-center text-amber-100">
        <p className="text-sm font-semibold tracking-wide">
          Memeriksa sesi Portal Panitia...
        </p>
      </div>
    );
  }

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
              onClick={() => void handleLockPortal()}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300/35 bg-rose-950/60 px-3.5 py-2 text-xs font-semibold text-rose-100 transition-colors duration-200 hover:bg-rose-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>Kunci Portal</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 sm:px-6">
        {/* Portal Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Menu Portal Panitia"
          className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-amber-300/75 bg-white p-1.5 shadow-sm"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'guests'}
            onClick={() => setActiveTab('guests')}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm ${
              activeTab === 'guests'
                ? 'bg-primary text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Distribusi Undangan</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'donations'}
            onClick={() => setActiveTab('donations')}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm ${
              activeTab === 'donations'
                ? 'bg-primary text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Receipt className="h-4 w-4" />
            <span>Bukti Transfer</span>
            {donationStats.pendingCount > 0 && (
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-950">
                {donationStats.pendingCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'donations' ? (
          <PanitiaDonationsPanel
            donations={donations}
            stats={donationStats}
            isLoading={isLoadingDonations}
            mutatingId={mutatingDonationId}
            onRefresh={loadDonations}
            onUpdateStatus={handleUpdateDonationStatus}
            onDelete={handleDeleteDonation}
          />
        ) : (
          <>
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

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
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

            <button
              type="button"
              onClick={() => void handleSaveSingleGuest()}
              disabled={isSavingGuests || !cleanedSingleName}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-400/80 bg-amber-100/90 px-4 py-2.5 text-sm font-bold text-amber-950 shadow-sm transition-colors duration-200 hover:bg-amber-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Database className="h-4 w-4 text-amber-700" />
              <span>Simpan ke Daftar Tamu</span>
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

        {/* Card 2: Persistent Supabase Guest List & Batch Generator */}
        <section className="mt-8 rounded-3xl border border-amber-300/75 bg-white p-6 shadow-card sm:p-8">
          <UlosDivider label="Database Tamu Undangan" />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson/10 text-crimson">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-serif text-xl font-bold text-slate-900 sm:text-2xl">
                  Daftar Tamu Undangan Tersimpan
                </h2>
                <p className="text-sm text-slate-600">
                  Tambahkan banyak nama sekaligus agar tersimpan permanen di Supabase dan siap dikirim kapan saja oleh seluruh panitia.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900">
              <Database className="h-3.5 w-3.5 text-emerald-700" />
              <span>{savedGuests.length} Tamu Tersimpan</span>
            </span>
          </div>

          <div className="mt-4">
            <label
              htmlFor="panitia-batch-names"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Tambah Daftar Nama Tamu Baru (Satu Nama per Baris)
            </label>
            <textarea
              id="panitia-batch-names"
              rows={4}
              value={batchText}
              onChange={(e) => setBatchText(e.target.value)}
              placeholder={'Budi Sinaga\nSinta Boru Panjaitan\nTogu Simanjuntak'}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                {unsavedDraftCount > 0
                  ? `${unsavedDraftCount} nama siap disimpan ke database permanen.`
                  : 'Ketik atau tempel daftar nama di atas lalu klik Simpan.'}
              </p>
              <button
                type="button"
                onClick={() => void handleSaveBatchGuests()}
                disabled={isSavingGuests || unsavedDraftCount === 0}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-crimson px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {isSavingGuests
                    ? 'Menyimpan...'
                    : `Simpan ke Daftar Tamu${unsavedDraftCount > 0 ? ` (${unsavedDraftCount})` : ''}`}
                </span>
              </button>
            </div>
          </div>

          {/* Search & Saved Guest List */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Daftar Siap Kirim ({savedGuestItems.length} dari {savedGuests.length} Tamu)
              </p>

              {savedGuests.length > 3 && (
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama tamu..."
                    className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-3 text-xs font-medium text-slate-900 outline-none focus:border-primary focus:bg-white"
                  />
                </div>
              )}
            </div>

            {isLoadingGuests ? (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-sm font-medium text-slate-600">
                Memuat daftar tamu tersimpan dari database...
              </div>
            ) : savedGuestItems.length > 0 ? (
              <div className="mt-3 space-y-2.5">
                {savedGuestItems.map((item) => {
                  const linkCopyKey = `guest-link-${item.id ?? item.cleanName}`;
                  const waCopyKey = `guest-wa-${item.id ?? item.cleanName}`;
                  const isLinkCopied = copiedKey === linkCopyKey;
                  const isWaCopied = copiedKey === waCopyKey;
                  const isDeleting = deletingId === item.id;

                  return (
                    <div
                      key={item.id ?? item.cleanName}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 transition-colors hover:border-amber-300"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-bold text-slate-900">
                          {item.cleanName}
                        </p>
                        <p className="truncate font-mono text-xs text-primary">
                          {item.inviteUrl}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopy(
                              linkCopyKey,
                              item.inviteUrl,
                              `Link untuk ${item.cleanName} berhasil disalin!`,
                            )
                          }
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-primary/25 bg-white px-3 py-1.5 text-xs font-bold text-primary transition-colors duration-200 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          {isLinkCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Salin Link</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleCopy(
                              waCopyKey,
                              item.whatsappText,
                              `Pesan WA untuk ${item.cleanName} berhasil disalin!`,
                            )
                          }
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors duration-200 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          {isWaCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Pesan Tersalin</span>
                            </>
                          ) : (
                            <>
                              <MessageSquareShare className="h-3.5 w-3.5" />
                              <span>Salin Pesan</span>
                            </>
                          )}
                        </button>

                        <a
                          href={item.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors duration-200 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          <span>Kirim WA</span>
                        </a>

                        {item.id && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleDeleteGuest(item.id!, item.cleanName)
                            }
                            disabled={isDeleting}
                            aria-label={`Hapus ${item.cleanName} dari daftar tamu`}
                            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-crimson transition-colors duration-200 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-amber-300/80 bg-amber-50/40 p-6 text-center text-slate-600">
                <p className="text-sm font-semibold text-slate-800">
                  {savedGuests.length === 0
                    ? 'Belum ada daftar tamu yang disimpan.'
                    : 'Tidak ada nama tamu yang cocok dengan pencarian.'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {savedGuests.length === 0
                    ? 'Ketik nama tamu di atas lalu klik "Simpan ke Daftar Tamu" agar tersimpan permanen di database.'
                    : 'Coba gunakan kata kunci pencarian lainnya.'}
                </p>
              </div>
            )}
          </div>
        </section>
          </>
        )}
      </main>

      <ToastBanner message={toastMessage} />
    </div>
  );
};

export default PanitiaLinkGenerator;
