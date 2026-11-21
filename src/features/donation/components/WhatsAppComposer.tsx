'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Loader2,
  MessageCircle,
  RefreshCw,
  Trash2,
  UploadCloud,
  Wallet,
} from 'lucide-react';
import {
  buildWhatsAppConfirmationUrl,
  formatRupiah,
  parseNominalInput,
} from '@/lib/formatters';
import type { BankAccount, WhatsAppConfirmationConfig } from '~types/natal';
import { donationsApi } from '../api/donationsApi';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024;

export interface WhatsAppComposerProps {
  accounts: BankAccount[];
  qrisEnabled: boolean;
  whatsapp: WhatsAppConfirmationConfig;
  proofRequirementNote?: string;
  guestName: string | null;
  selectedBankId: string;
  onSelectBank: (bankId: string) => void;
  onNotify?: (message: string) => void;
}

interface ConfirmedUploadState {
  confirmationCode: string;
  donorName: string;
  amount: number;
  bankName: string;
  whatsappUrl: string;
}

/**
 * Interactive donation confirmation composer supporting optional transfer proof upload
 * to private server storage followed by a prefilled WhatsApp notification to the treasurer.
 */
export const WhatsAppComposer: React.FC<WhatsAppComposerProps> = ({
  accounts,
  qrisEnabled,
  whatsapp,
  proofRequirementNote,
  guestName,
  selectedBankId,
  onSelectBank,
  onNotify,
}) => {
  const [donorName, setDonorName] = useState<string>(guestName ?? '');
  const [nominalText, setNominalText] = useState<string>('100000');
  const [donorNote, setDonorNote] = useState<string>('');
  const [website, setWebsite] = useState<string>('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedUpload, setConfirmedUpload] =
    useState<ConfirmedUploadState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!proofFile) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(proofFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [proofFile]);

  const selectedBank = useMemo(
    () => accounts.find((acc) => acc.id === selectedBankId),
    [accounts, selectedBankId],
  );

  const parsedNominal = useMemo(
    () => parseNominalInput(nominalText),
    [nominalText],
  );

  const resolvedBankName =
    selectedBankId === 'qris' ? 'QRIS' : (selectedBank?.bankName ?? null);

  const whatsappUrl = useMemo(
    () =>
      buildWhatsAppConfirmationUrl({
        phone: whatsapp.phoneNumber,
        donorName: donorName.trim() || guestName || null,
        amount: parsedNominal,
        bankName: resolvedBankName,
        note: donorNote,
      }),
    [
      whatsapp.phoneNumber,
      donorName,
      guestName,
      parsedNominal,
      resolvedBankName,
      donorNote,
    ],
  );

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    setErrorMessage(null);
    const nextFile = event.target.files?.[0] ?? null;
    if (!nextFile) {
      return;
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(nextFile.type)) {
      setErrorMessage(
        'Format file tidak didukung. Pilih foto berformat JPG, PNG, atau WEBP.',
      );
      event.target.value = '';
      return;
    }

    if (nextFile.size <= 0 || nextFile.size > MAX_PROOF_SIZE_BYTES) {
      setErrorMessage('Ukuran foto bukti transfer maksimal 5 MB.');
      event.target.value = '';
      return;
    }

    setProofFile(nextFile);
    setConfirmedUpload(null);
  };

  const handleClearFile = (): void => {
    setProofFile(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadAndConfirm = async (): Promise<void> => {
    setErrorMessage(null);

    const cleanName = donorName.trim() || guestName?.trim() || '';
    if (cleanName.length < 2) {
      setErrorMessage('Mohon isi nama pengirim minimal 2 karakter.');
      return;
    }

    if (!parsedNominal || parsedNominal < 1000) {
      setErrorMessage('Mohon masukkan nominal transfer minimal Rp 1.000.');
      return;
    }

    if (!proofFile) {
      setErrorMessage('Mohon pilih foto bukti transfer terlebih dahulu.');
      return;
    }

    setIsUploading(true);
    try {
      const response = await donationsApi.uploadConfirmation({
        donorName: cleanName,
        amount: parsedNominal,
        bankId: selectedBankId,
        note: donorNote.trim(),
        proof: proofFile,
        website,
      });

      const { confirmation } = response;
      const waWithCodeUrl = buildWhatsAppConfirmationUrl({
        phone: whatsapp.phoneNumber,
        donorName: confirmation.donorName,
        amount: confirmation.amount,
        bankName: confirmation.bankName,
        note: confirmation.note,
        confirmationCode: confirmation.confirmationCode,
        proofUploaded: true,
      });

      setConfirmedUpload({
        confirmationCode: confirmation.confirmationCode,
        donorName: confirmation.donorName,
        amount: confirmation.amount,
        bankName: confirmation.bankName,
        whatsappUrl: waWithCodeUrl,
      });
      setWebsite('');
      handleClearFile();
      onNotify?.(
        `Bukti transfer tersimpan (#${confirmation.confirmationCode})! Silakan lanjutkan konfirmasi ke WhatsApp.`,
      );

      if (typeof window !== 'undefined') {
        window.open(waWithCodeUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal mengunggah bukti transfer. Silakan coba lagi.';
      setErrorMessage(msg);
      onNotify?.(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleResetConfirmed = (): void => {
    setConfirmedUpload(null);
    setErrorMessage(null);
    setDonorNote('');
  };

  return (
    <div className="relative mt-6 overflow-hidden rounded-3xl border border-emerald-200 bg-white p-5 shadow-card sm:p-7">
      <div
        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-600 via-amber-400 to-emerald-600"
        aria-hidden="true"
      />

      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
          <Wallet className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-serif text-xl font-bold text-slate-900">
            Konfirmasi &amp; Kirim Bukti Transfer via WhatsApp
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            Kirim konfirmasi dan bukti transfer ke{' '}
            <strong className="font-semibold text-slate-900">
              {whatsapp.treasurerName} ({whatsapp.phoneNumber})
            </strong>
            .
          </p>
        </div>
      </div>

      {proofRequirementNote && (
        <p className="mt-3.5 rounded-xl border border-emerald-200 bg-emerald-50/75 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-emerald-950 sm:text-sm">
          Anda dapat mengunggah foto bukti transfer langsung di bawah ini agar
          tercatat aman di Portal Panitia, lalu lanjutkan notifikasi ke
          WhatsApp Bendahara.
        </p>
      )}

      {/* Hidden anti-spam honeypot field */}
      <div
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <label htmlFor="donor-website">Website</label>
        <input
          id="donor-website"
          name="website"
          type="text"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {confirmedUpload ? (
        <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50/90 p-5 text-center sm:p-6">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-3 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
            Bukti Transfer Berhasil Diunggah
          </p>
          <p className="mt-1 font-serif text-xl font-bold text-slate-900">
            Kode Konfirmasi: #{confirmedUpload.confirmationCode}
          </p>
          <p className="mt-1.5 text-sm text-slate-700">
            Atas nama{' '}
            <strong className="font-semibold text-slate-900">
              {confirmedUpload.donorName}
            </strong>{' '}
            sebesar{' '}
            <strong className="font-semibold text-emerald-900">
              {formatRupiah(confirmedUpload.amount)}
            </strong>{' '}
            ({confirmedUpload.bankName}).
          </p>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <a
              href={confirmedUpload.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-700 to-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:text-base"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Buka Chat WhatsApp Bendahara</span>
              <ExternalLink className="h-4 w-4 opacity-85" />
            </a>

            <button
              type="button"
              onClick={handleResetConfirmed}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Unggah Bukti Lain</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="donor-name"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Nama Pengirim / Keluarga
              </label>
              <input
                id="donor-name"
                type="text"
                value={donorName}
                onChange={(e) => {
                  setDonorName(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="Contoh: Budi Sinaga"
                maxLength={64}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label
                htmlFor="donor-bank"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Rekening Tujuan
              </label>
              <select
                id="donor-bank"
                value={selectedBankId}
                onChange={(e) => onSelectBank(e.target.value)}
                className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.bankName} ({acc.accountNumber})
                  </option>
                ))}
                {qrisEnabled && <option value="qris">QRIS</option>}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="donor-nominal"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Nominal Sumbangan Kasih
            </label>
            <div className="mb-2.5 flex flex-wrap gap-2">
              {whatsapp.suggestedAmounts.map((amt) => {
                const isActive = parsedNominal === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setNominalText(String(amt));
                      setErrorMessage(null);
                    }}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 text-xs font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm ${
                      isActive
                        ? 'border-crimson bg-gradient-to-r from-crimson to-primary text-white shadow-sm'
                        : 'border-amber-300 bg-amber-50/70 text-slate-800 hover:border-amber-500'
                    }`}
                  >
                    {formatRupiah(amt)}
                  </button>
                );
              })}
            </div>
            <input
              id="donor-nominal"
              type="text"
              inputMode="numeric"
              value={nominalText}
              onChange={(e) => {
                setNominalText(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="Masukkan nominal (mis. 150000)"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base tabular-nums text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label
              htmlFor="donor-note"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Catatan / Pokok Doa (Opsional)
            </label>
            <input
              id="donor-note"
              type="text"
              value={donorNote}
              onChange={(e) => setDonorNote(e.target.value)}
              placeholder="Contoh: Semoga acara berjalan khidmat dan penuh sukacita"
              maxLength={140}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Transfer Receipt Upload Field */}
          <div>
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">
              Foto / Screenshot Bukti Transfer (Direkomendasikan)
            </span>
            <input
              ref={fileInputRef}
              id="donor-proof"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />

            {proofFile && previewUrl ? (
              <div className="flex flex-col gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-emerald-200 bg-white">
                    <Image
                      src={previewUrl}
                      alt="Pratinjau foto bukti transfer"
                      width={64}
                      height={64}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {proofFile.name}
                    </p>
                    <p className="text-xs font-medium text-emerald-800">
                      Siap diunggah (
                      {Math.max(1, Math.round(proofFile.size / 1024))} KB)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="donor-proof"
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Ganti Foto
                  </label>
                  <button
                    type="button"
                    onClick={handleClearFile}
                    aria-label="Hapus foto bukti transfer"
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-crimson transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="donor-proof"
                className="flex min-h-[76px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-amber-300/90 bg-amber-50/40 px-4 py-4 text-center transition-colors duration-200 hover:border-emerald-500 hover:bg-emerald-50/40 focus-within:ring-2 focus-within:ring-primary"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                  <ImagePlus className="h-4 w-4 text-emerald-700" />
                  <span>Pilih Foto / Screenshot Bukti Transfer</span>
                </div>
                <span className="text-xs text-slate-500">
                  Format JPG, PNG, atau WEBP (maksimal 5 MB) — disimpan aman
                  di Portal Panitia
                </span>
              </label>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
            >
              {errorMessage}
            </div>
          )}

          {proofFile ? (
            <button
              type="button"
              onClick={() => void handleUploadAndConfirm()}
              disabled={isUploading}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-700 to-emerald-800 px-5 py-3 text-base font-bold text-white shadow-lg shadow-emerald-700/20 transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Mengunggah Bukti Transfer...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-5 w-5" />
                  <span>Upload Bukti &amp; Konfirmasi via WhatsApp</span>
                </>
              )}
            </button>
          ) : (
            <div className="space-y-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-700 to-emerald-800 px-5 py-3 text-base font-bold text-white shadow-lg shadow-emerald-700/20 transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                <MessageCircle className="h-5 w-5" />
                <span>Konfirmasi Sumbangan via WhatsApp</span>
              </a>
              <p className="text-center text-xs text-slate-500">
                Belum memilih foto di atas? Anda tetap bisa melampirkan foto
                langsung di chat WhatsApp saat terbuka.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WhatsAppComposer;
