/**
 * Formatting, sanitization, URL builder, clipboard, and countdown utilities.
 */

const MAX_GUEST_NAME_LENGTH = 64;

/**
 * Sanitizes the `to` query parameter for display and OpenGraph metadata.
 * Returns null when absent or empty after stripping unsafe characters.
 */
export function sanitizeGuestName(raw?: string | string[] | null): string | null {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (typeof candidate !== 'string') {
    return null;
  }

  const cleaned = candidate
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return null;
  }

  return cleaned.slice(0, MAX_GUEST_NAME_LENGTH);
}

/**
 * Normalizes an Indonesian phone number into international digits (`628...`) for wa.me links.
 */
export function normalizeIndonesianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) {
    return '';
  }
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Formats a positive number into deterministic Rupiah display (`Rp 100.000`).
 */
export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${formatted}`;
}

/**
 * Parses a user-entered currency string (e.g. "150.000" or "Rp 150000") into a positive integer.
 */
export function parseNominalInput(raw: string): number | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return null;
  }
  const value = Number.parseInt(digits, 10);
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }
  return value;
}

export interface WhatsAppConfirmationParams {
  phone: string;
  donorName?: string | null;
  amount?: number | null;
  bankName?: string | null;
  note?: string | null;
  confirmationCode?: string | null;
  proofUploaded?: boolean;
}

/**
 * Builds a `https://wa.me/...` URL with a pre-filled confirmation message for the committee treasurer.
 */
export function buildWhatsAppConfirmationUrl(params: WhatsAppConfirmationParams): string {
  const normalizedPhone = normalizeIndonesianPhone(params.phone);
  const nameText = sanitizeGuestName(params.donorName) ?? '[Nama Lengkap]';
  const amountText =
    typeof params.amount === 'number' && params.amount > 0
      ? formatRupiah(params.amount)
      : 'Rp ...';
  const bankClause = params.bankName?.trim()
    ? ` melalui ${params.bankName.trim()}`
    : '';
  const codeClause = params.confirmationCode?.trim()
    ? `\nKode Konfirmasi: #${params.confirmationCode.trim().replace(/^#/, '')}`
    : '';
  const noteClause = params.note?.trim()
    ? `\nCatatan/Doa: ${params.note.trim()}`
    : '';
  const closingClause = params.proofUploaded
    ? 'Bukti transfer sudah saya unggah melalui website undangan. Mohon berkenan dicek di Portal Panitia. Tuhan memberkati pelayanan Panitia!'
    : 'Berikut saya lampirkan bukti transfernya. Tuhan memberkati pelayanan Panitia!';
  const actionVerb = params.proofUploaded
    ? 'telah mengunggah bukti transfer sumbangan Natal'
    : 'ingin mengonfirmasi sumbangan Natal';

  const message =
    `Horas, saya ${nameText} ${actionVerb} untuk Naposobulung sebesar ${amountText}${bankClause}.` +
    `${codeClause}${noteClause}\n\n${closingClause}`;

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export interface CountdownRemaining {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

/**
 * Computes remaining days, hours, minutes, and seconds until `targetIsoDate`.
 */
export function calculateTimeRemaining(
  targetIsoDate: string,
  nowMs: number = Date.now(),
): CountdownRemaining {
  const targetMs = Date.parse(targetIsoDate);
  if (Number.isNaN(targetMs)) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
    };
  }

  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isPast: false,
  };
}

/**
 * Copies text to clipboard using Navigator Clipboard API with an execCommand fallback for older mobile webviews.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea fallback when clipboard permission is denied in in-app webviews.
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
