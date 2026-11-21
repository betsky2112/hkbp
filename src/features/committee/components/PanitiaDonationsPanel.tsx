'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Receipt,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { formatRupiah } from '@/lib/formatters';
import type {
  DonationConfirmationEntry,
  DonationSummaryStats,
  DonationVerificationStatus,
} from '~types/natal';
import { UlosDivider } from '~components/ui';

export interface PanitiaDonationsPanelProps {
  donations: DonationConfirmationEntry[];
  stats: DonationSummaryStats;
  isLoading: boolean;
  mutatingId: string | null;
  onRefresh: () => Promise<void>;
  onUpdateStatus: (
    id: string,
    status: DonationVerificationStatus,
  ) => Promise<void>;
  onDelete: (id: string, donorName: string, code: string) => Promise<void>;
}

type StatusFilter = 'all' | DonationVerificationStatus;

const STATUS_BADGE_CONFIG: Record<
  DonationVerificationStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'Menunggu Verifikasi',
    className: 'border-amber-300 bg-amber-100/90 text-amber-950',
  },
  verified: {
    label: 'Terverifikasi',
    className: 'border-emerald-300 bg-emerald-100/90 text-emerald-900',
  },
  rejected: {
    label: 'Ditolak',
    className: 'border-rose-300 bg-rose-100/90 text-rose-900',
  },
};

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Committee portal panel for reviewing uploaded transfer proofs, checking totals,
 * and verifying or rejecting incoming Christmas donations.
 */
export const PanitiaDonationsPanel: React.FC<PanitiaDonationsPanelProps> = ({
  donations,
  stats,
  isLoading,
  mutatingId,
  onRefresh,
  onUpdateStatus,
  onDelete,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewEntry, setPreviewEntry] =
    useState<DonationConfirmationEntry | null>(null);

  useEffect(() => {
    if (!previewEntry) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setPreviewEntry(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewEntry]);

  const filteredDonations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return donations.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.donorName.toLowerCase().includes(query) ||
        item.confirmationCode.toLowerCase().includes(query) ||
        item.bankName.toLowerCase().includes(query)
      );
    });
  }, [donations, searchQuery, statusFilter]);

  return (
    <section className="rounded-3xl border border-amber-300/75 bg-white p-6 shadow-card sm:p-8">
      <UlosDivider label="Rekap Bukti Transfer Donatur" />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <Receipt className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-serif text-xl font-bold text-slate-900 sm:text-2xl">
              Verifikasi Sumbangan Kasih
            </h2>
            <p className="text-sm text-slate-600">
              Periksa foto bukti transfer yang diunggah jemaat dan catat status
              verifikasi bendahara.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onRefresh()}
          disabled={isLoading}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 sm:text-sm"
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
          />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Summary Metric Cards */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Dana Terverifikasi
          </p>
          <p className="mt-1 font-serif text-xl font-extrabold tabular-nums text-emerald-950">
            {formatRupiah(stats.verifiedAmount)}
          </p>
          <p className="mt-0.5 text-xs font-medium text-emerald-700">
            {stats.verifiedCount} transaksi terkonfirmasi
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
            Menunggu Cek
          </p>
          <p className="mt-1 font-serif text-xl font-extrabold tabular-nums text-amber-950">
            {formatRupiah(stats.pendingAmount)}
          </p>
          <p className="mt-0.5 text-xs font-medium text-amber-800">
            {stats.pendingCount} transaksi belum dicek
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Total Konfirmasi
          </p>
          <p className="mt-1 font-serif text-xl font-extrabold tabular-nums text-slate-900">
            {stats.totalCount} Bukti
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-600">
            {stats.rejectedCount} ditolak
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: 'all', label: `Semua (${stats.totalCount})` },
              { key: 'pending', label: `Menunggu (${stats.pendingCount})` },
              {
                key: 'verified',
                label: `Terverifikasi (${stats.verifiedCount})`,
              },
              { key: 'rejected', label: `Ditolak (${stats.rejectedCount})` },
            ] as const
          ).map((tab) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex min-h-[38px] cursor-pointer items-center rounded-full border px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau kode #NTL..."
            className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-3 text-xs font-medium text-slate-900 outline-none focus:border-primary focus:bg-white sm:text-sm"
          />
        </div>
      </div>

      {/* Donation Confirmations List */}
      {isLoading ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-sm font-medium text-slate-600">
          Memuat daftar konfirmasi dan bukti transfer...
        </div>
      ) : filteredDonations.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-amber-300/80 bg-amber-50/40 p-6 text-center text-slate-600">
          <p className="text-sm font-semibold text-slate-800">
            {donations.length === 0
              ? 'Belum ada bukti transfer yang diunggah melalui website.'
              : 'Tidak ada data yang sesuai dengan filter atau pencarian.'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Saat jemaat mengunggah bukti transfer pada bagian Sumbangan Kasih,
            datanya akan muncul otomatis di sini.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {filteredDonations.map((item) => {
            const badge = STATUS_BADGE_CONFIG[item.status];
            const isBusy = mutatingId === item.id;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 transition-colors hover:border-amber-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-extrabold text-primary">
                        #{item.confirmationCode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3 w-3" />
                        {formatTimestamp(item.createdAt)}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-base font-bold text-slate-900">
                        {item.donorName}
                      </h3>
                      <span className="font-sans text-base font-extrabold tabular-nums text-emerald-800">
                        {formatRupiah(item.amount)}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        via {item.bankName}
                      </span>
                    </div>

                    {item.note && (
                      <p className="mt-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs italic text-slate-700">
                        &ldquo;{item.note}&rdquo;
                      </p>
                    )}
                  </div>

                  {item.proofSignedUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewEntry(item)}
                      className="group relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-amber-300/80 bg-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label={`Lihat bukti transfer ${item.donorName}`}
                    >
                      <Image
                        src={item.proofSignedUrl}
                        alt={`Bukti transfer ${item.donorName}`}
                        width={80}
                        height={80}
                        unoptimized
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-slate-950/70 py-0.5 text-[10px] font-bold text-white">
                        Lihat
                      </span>
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3">
                  {item.proofSignedUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewEntry(item)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-primary/25 bg-white px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Lihat Bukti</span>
                    </button>
                  )}

                  {item.status !== 'verified' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onUpdateStatus(item.id, 'verified')}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Verifikasi</span>
                    </button>
                  )}

                  {item.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onUpdateStatus(item.id, 'rejected')}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Tolak</span>
                    </button>
                  )}

                  {item.status !== 'pending' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onUpdateStatus(item.id, 'pending')}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Pending</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void onDelete(
                        item.id,
                        item.donorName,
                        item.confirmationCode,
                      )
                    }
                    aria-label={`Hapus konfirmasi ${item.donorName}`}
                    className="ml-auto inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-crimson transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Proof Image Lightbox Modal */}
      {previewEntry && previewEntry.proofSignedUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Bukti transfer ${previewEntry.donorName}`}
          onClick={() => setPreviewEntry(null)}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-amber-300/60 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <p className="font-mono text-xs font-extrabold text-primary">
                  #{previewEntry.confirmationCode} •{' '}
                  {formatRupiah(previewEntry.amount)}
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  {previewEntry.donorName}
                </h3>
                <p className="text-xs text-slate-600">
                  {previewEntry.bankName} •{' '}
                  {formatTimestamp(previewEntry.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewEntry(null)}
                aria-label="Tutup pratinjau bukti transfer"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex max-h-[65vh] items-center justify-center overflow-auto rounded-2xl border border-slate-200 bg-slate-100 p-2">
              <Image
                src={previewEntry.proofSignedUrl}
                alt={`Foto bukti transfer ${previewEntry.donorName}`}
                width={720}
                height={960}
                unoptimized
                className="max-h-[60vh] w-auto rounded-xl object-contain"
              />
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <a
                href={previewEntry.proofSignedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-primary/25 bg-white px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/5"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Buka Ukuran Penuh</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewEntry(null)}
                className="inline-flex min-h-[42px] cursor-pointer items-center rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-hkbp-royal"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PanitiaDonationsPanel;
