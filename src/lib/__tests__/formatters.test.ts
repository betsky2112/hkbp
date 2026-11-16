import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppConfirmationUrl,
  calculateTimeRemaining,
  formatRupiah,
  normalizeIndonesianPhone,
  parseNominalInput,
  sanitizeGuestName,
} from '@/lib/formatters';

describe('formatters & invitation utilities', () => {
  it('sanitizes guest name from URL query parameter safely', () => {
    expect(sanitizeGuestName('Budi Sinaga')).toBe('Budi Sinaga');
    expect(sanitizeGuestName('  Budi   <b>Sinaga</b>  ')).toBe('Budi bSinaga/b');
    expect(sanitizeGuestName(['Rismauli', 'Ignored'])).toBe('Rismauli');
    expect(sanitizeGuestName('   ')).toBeNull();
    expect(sanitizeGuestName(undefined)).toBeNull();
    expect(sanitizeGuestName('A'.repeat(100))).toHaveLength(64);
  });

  it('normalizes Indonesian phone numbers to international 62 format', () => {
    expect(normalizeIndonesianPhone('0812-3456-7890')).toBe('6281234567890');
    expect(normalizeIndonesianPhone('+62 812 3456 7890')).toBe('6281234567890');
    expect(normalizeIndonesianPhone('81234567890')).toBe('6281234567890');
    expect(normalizeIndonesianPhone('6281234567890')).toBe('6281234567890');
    expect(normalizeIndonesianPhone('')).toBe('');
  });

  it('formats and parses Rupiah values deterministically', () => {
    expect(formatRupiah(100000)).toBe('Rp 100.000');
    expect(formatRupiah(2500000)).toBe('Rp 2.500.000');
    expect(parseNominalInput('Rp 150.000')).toBe(150000);
    expect(parseNominalInput('0')).toBeNull();
    expect(parseNominalInput('abc')).toBeNull();
  });

  it('builds a WhatsApp confirmation URL with prefilled message', () => {
    const url = buildWhatsAppConfirmationUrl({
      phone: '081234567890',
      donorName: 'Budi Sinaga',
      amount: 250000,
      bankName: 'Bank BRI',
    });

    expect(url.startsWith('https://wa.me/6281234567890?text=')).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).toContain('Budi Sinaga');
    expect(decoded).toContain('Rp 250.000');
    expect(decoded).toContain('Bank BRI');
  });

  it('calculates countdown remaining accurately for future, past, and invalid dates', () => {
    const target = '2026-12-19T17:00:00+07:00';
    const targetMs = Date.parse(target);

    const oneDayAndTwoHoursBefore = targetMs - (86400 + 2 * 3600 + 5 * 60 + 9) * 1000;
    expect(calculateTimeRemaining(target, oneDayAndTwoHoursBefore)).toEqual({
      totalMs: (86400 + 7200 + 300 + 9) * 1000,
      days: 1,
      hours: 2,
      minutes: 5,
      seconds: 9,
      isPast: false,
    });

    expect(calculateTimeRemaining(target, targetMs + 1000).isPast).toBe(true);
    expect(calculateTimeRemaining('invalid-date', Date.now()).isPast).toBe(true);
  });
});
