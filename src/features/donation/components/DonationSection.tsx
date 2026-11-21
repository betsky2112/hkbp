'use client';

import React, { useCallback, useState } from 'react';
import { AlertCircle, Gift, HeartHandshake } from 'lucide-react';
import type { BankAccount, DonationConfig } from '~types/natal';
import { UlosDivider } from '~components/ui';
import { useClipboardCopy } from '../hooks/useClipboardCopy';
import { BankAccountCard } from './BankAccountCard';
import { BudgetEstimationCard } from './BudgetEstimationCard';
import { QrisCard } from './QrisCard';
import { WhatsAppComposer } from './WhatsAppComposer';

export interface DonationSectionProps {
  donation: DonationConfig;
  guestName: string | null;
  onNotify: (message: string) => void;
}

/**
 * Donation / Sumbangan Kasih section with copyable bank cards, QRIS download, and WhatsApp confirmation.
 */
export const DonationSection: React.FC<DonationSectionProps> = ({
  donation,
  guestName,
  onNotify,
}) => {
  const { copiedId, copyValue } = useClipboardCopy(2400);
  const [selectedBankId, setSelectedBankId] = useState<string>(
    donation.accounts[0]?.id ?? '',
  );

  const handleCopyAccount = useCallback(
    async (account: BankAccount): Promise<void> => {
      const ok = await copyValue(account.id, account.accountNumber);
      if (ok) {
        setSelectedBankId(account.id);
        onNotify(`Nomor rekening ${account.bankName} berhasil disalin!`);
      } else {
        onNotify('Gagal menyalin otomatis. Silakan salin nomor secara manual.');
      }
    },
    [copyValue, onNotify],
  );

  const handleCopyCallback = useCallback(
    (account: BankAccount) => {
      void handleCopyAccount(account);
    },
    [handleCopyAccount],
  );

  return (
    <section
      id="donasi"
      className="scroll-mt-24 bg-gradient-to-b from-[#F8FAFC] via-[#FFFDF9] to-[#FFFDF9] px-4 py-14 text-slate-900 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-2xl lg:max-w-3xl">
        <UlosDivider label="Tumpak & Sumbangan Kasih" />

        <div className="mt-3 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-crimson/20 bg-crimson/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-crimson">
            <Gift className="h-3.5 w-3.5" />
            Persembahan Kasih Natal
          </span>
          <h2 className="mt-2.5 font-serif text-2xl font-bold text-primary sm:text-3xl">
            {donation.appealTitle}
          </h2>
          <p className="mx-auto mt-2.5 max-w-prose text-base leading-relaxed text-slate-700">
            {donation.appealMessage}
          </p>
        </div>

        {donation.transparencyNotes.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {donation.transparencyNotes.map((note) => (
              <span
                key={note}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/75 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"
              >
                <HeartHandshake className="h-3.5 w-3.5 text-crimson" />
                <span>{note}</span>
              </span>
            ))}
          </div>
        )}

        {donation.costEstimations && donation.costEstimations.length > 0 && (
          <BudgetEstimationCard items={donation.costEstimations} />
        )}

        {donation.proofRequirementNote && (
          <div
            role="note"
            className="mt-6 flex items-start gap-3.5 rounded-2xl border border-amber-400/90 bg-amber-50/90 p-4 text-left shadow-sm sm:p-5"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-crimson/10 text-crimson">
              <AlertCircle className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-crimson">
                Penting • Konfirmasi Bukti Transfer
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
                &ldquo;{donation.proofRequirementNote}&rdquo;
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {donation.accounts.map((account) => (
            <BankAccountCard
              key={account.id}
              account={account}
              isCopied={copiedId === account.id}
              onCopy={handleCopyCallback}
            />
          ))}
        </div>

        <QrisCard qris={donation.qris} />

        <WhatsAppComposer
          accounts={donation.accounts}
          qrisEnabled={donation.qris.enabled}
          whatsapp={donation.whatsapp}
          proofRequirementNote={donation.proofRequirementNote}
          guestName={guestName}
          selectedBankId={selectedBankId}
          onSelectBank={setSelectedBankId}
          onNotify={onNotify}
        />
      </div>
    </section>
  );
};

export default DonationSection;
