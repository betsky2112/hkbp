import { normalizeIndonesianPhone } from './formatters';

export interface CalendarEventParams {
  title: string;
  description: string;
  location: string;
  /** ISO string e.g. "2026-12-26T19:00:00+07:00" */
  isoStartDate: string;
  /** Duration in hours, defaults to 2.5 */
  durationHours?: number;
  /** Optional deterministic ISO timestamp for DTSTAMP; defaults to isoStartDate to keep SSR/CSR output identical. */
  dtStampIso?: string;
}

function formatIsoToUtcString(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

/**
 * Builds a direct Google Calendar event creation URL.
 */
export function buildGoogleCalendarUrl(params: CalendarEventParams): string {
  const startDate = new Date(params.isoStartDate);
  const durationMs = (params.durationHours ?? 2.5) * 60 * 60 * 1000;
  const endDate = new Date(startDate.getTime() + durationMs);

  const startUtc = formatIsoToUtcString(startDate);
  const endUtc = formatIsoToUtcString(endDate);

  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', params.title);
  url.searchParams.set('dates', `${startUtc}/${endUtc}`);
  url.searchParams.set('details', params.description);
  url.searchParams.set('location', params.location);

  return url.toString();
}

/**
 * Generates an iCalendar (.ics) data URI compatible with Apple Calendar, Outlook, and Android.
 */
export function buildIcsCalendarDataUri(params: CalendarEventParams): string {
  const startDate = new Date(params.isoStartDate);
  const durationMs = (params.durationHours ?? 2.5) * 60 * 60 * 1000;
  const endDate = new Date(startDate.getTime() + durationMs);

  const startUtc = formatIsoToUtcString(startDate);
  const endUtc = formatIsoToUtcString(endDate);
  const dtStampUtc = params.dtStampIso
    ? formatIsoToUtcString(new Date(params.dtStampIso))
    : startUtc;

  const cleanDescription = params.description.replace(/\r?\n/g, '\\n');
  const cleanTitle = params.title.replace(/[,;]/g, ' ');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HKBP Sei Rampah//Undangan Natal//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:natal-${startDate.getTime()}@hkbpseirampah.org`,
    `DTSTAMP:${dtStampUtc}`,
    `DTSTART:${startUtc}`,
    `DTEND:${endUtc}`,
    `SUMMARY:${cleanTitle}`,
    `DESCRIPTION:${cleanDescription}`,
    `LOCATION:${params.location}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Pengingat Perayaan Natal HKBP',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return `data:text/calendar;charset=utf8,${encodeURIComponent(icsContent)}`;
}

export interface HelpdeskParams {
  phone: string;
  churchName: string;
  venueName: string;
}

/**
 * Builds a WhatsApp helper link for route and general event assistance.
 */
export function buildHelpdeskWhatsAppUrl(params: HelpdeskParams): string {
  const phone = normalizeIndonesianPhone(params.phone);
  const message = [
    `Syalom Panitia Natal ${params.churchName}!`,
    '',
    `Saya ingin bertanya seputar rute, lokasi ${params.venueName}, atau info perayaan Natal. Mohon bantuannya ya. Terima kasih!`,
  ].join('\n');

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
