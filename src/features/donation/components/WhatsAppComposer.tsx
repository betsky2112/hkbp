'use client';

import React, { useMemo, useState } from 'react';
import { MessageCircle, Wallet } from 'lucide-react';
import {
  buildWhatsAppConfirmationUrl,
  formatRupiah,
  parseNominalInput,
} from '@/lib/formatters';
import type { BankAccount, WhatsAppConfirmationConfig } from '~types/natal';

export interface WhatsAppComposerProps {
  accounts: BankAccount[];
  qrisEnabled: boolean;
  whatsapp: WhatsAppConfirmationConfig;
  proofRequirementNote?: string;
  guestName: string | null;
  selectedBankId: string;
  onSelectBank: (bankId: string) => void;
}

/**
 * Interactive WhatsApp donation confirmation builder with 16px mobile inputs and 44px+ buttons.
 */
export const WhatsAppComposer: React.FC<WhatsAppComposerProps> = ({
  accounts,
  qrisEnabled,
  whatsapp,
  proofRequirementNote,
  guestName,
  selectedBankId,
  onSelectBank,
}) => {
  const [donorName, setDonorName] = useState<string>(guestName ?? '');
  const [nominalText, setNominalText] = useState<string>('100000');
  const [donorNote, setDonorNote] = useState<string>('');

  const selectedBank = useMemo(
    () => accounts.find((acc) => acc.id === selectedBankId),
    [accounts, selectedBankId],
  );

  const parsedNominal = useMemo(
    () => parseNominalInput(nominalText),
    [nominalText],
  );

  const whatsappUrl = useMemo(
    () =>
      buildWhatsAppConfirmationUrl({
        phone: whatsapp.phoneNumber,
        donorName: donorName.trim() || guestName || null,
        amount: parsedNominal,
        bankName:
          selectedBankId === 'qris' ? 'QRIS' : (selectedBank?.bankName ?? null),
        note: donorNote,
      }),
    [
      whatsapp.phoneNumber,
      donorName,
      guestName,
      parsedNominal,
      selectedBankId,
      selectedBank?.bankName,
      donorNote,
    ],
  );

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
          Mohon sertakan tangkapan layar / foto bukti transfer saat chat WhatsApp terbuka karena rekening tidak terhubung dengan M-Banking.
        </p>
      )}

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
              onChange={(e) => setDonorName(e.target.value)}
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
            Nominal Sumbangan Kasih (Opsional)
          </label>
          <div className="mb-2.5 flex flex-wrap gap-2">
            {whatsapp.suggestedAmounts.map((amt) => {
              const isActive = parsedNominal === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setNominalText(String(amt))}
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
            onChange={(e) => setNominalText(e.target.value)}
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

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-700 to-emerald-800 px-5 py-3 text-base font-bold text-white shadow-lg shadow-emerald-700/20 transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-5 w-5" />
          <span>Konfirmasi Sumbangan via WhatsApp</span>
        </a>
      </div>
    </div>
  );
};

export default WhatsAppComposer;
