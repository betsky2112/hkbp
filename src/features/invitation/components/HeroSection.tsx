'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import {
    Calendar,
    CalendarPlus,
    Clock,
    Download,
    ExternalLink,
    HelpCircle,
    MapPin,
    Shirt,
    Sparkles,
} from 'lucide-react';
import type { EventScheduleConfig, SiteConfig } from '~types/natal';
import {
    buildGoogleCalendarUrl,
    buildHelpdeskWhatsAppUrl,
    buildIcsCalendarDataUri,
} from '@/lib/calendar';
import {
    BethlehemStarMark,
    ChristmasSnowfall,
    FestiveWaveTransition,
    UlosDivider,
} from '~components/ui';
import { useCountdown } from '../hooks/useCountdown';

export interface HeroSectionProps {
    site: SiteConfig;
    event: EventScheduleConfig;
    guestName: string | null;
    helpdeskPhone?: string;
}

/**
 * Simple, sacred Christmas Hero displaying HKBP logo, Bible verse sanctuary card,
 * layout-stable countdown tiles, and schedule card with safe spacing below the floating nav.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
    site,
    event,
    guestName,
    helpdeskPhone,
}) => {
    const { countdown, mounted } = useCountdown(event.isoStartDate);

    const countdownUnits = useMemo(
        () => [
            { label: 'Hari', value: countdown.days },
            { label: 'Jam', value: countdown.hours },
            { label: 'Menit', value: countdown.minutes },
            { label: 'Detik', value: countdown.seconds },
        ],
        [countdown.days, countdown.hours, countdown.minutes, countdown.seconds],
    );

    const googleCalendarUrl = useMemo(
        () =>
            buildGoogleCalendarUrl({
                title: `Perayaan Natal Remaja & Naposobulung ${site.churchName}`,
                description: `${event.themeVerse} (${event.themeReference})\n\nTempat: ${event.venueName} - ${event.venueAddress}\nNuansa Busana: ${event.dressCode}`,
                location: `${event.venueName}, ${event.venueAddress}`,
                isoStartDate: event.isoStartDate,
            }),
        [event, site.churchName],
    );

    const icsCalendarUrl = useMemo(
        () =>
            buildIcsCalendarDataUri({
                title: `Perayaan Natal Remaja & Naposobulung ${site.churchName}`,
                description: `${event.themeVerse} (${event.themeReference})\nTempat: ${event.venueName}`,
                location: `${event.venueName}, ${event.venueAddress}`,
                isoStartDate: event.isoStartDate,
            }),
        [event, site.churchName],
    );

    const helpdeskWhatsAppUrl = useMemo(
        () =>
            buildHelpdeskWhatsAppUrl({
                phone: helpdeskPhone || '082276342584',
                churchName: site.churchName,
                venueName: event.venueName,
            }),
        [event.venueName, helpdeskPhone, site.churchName],
    );

    return (
        <section
            id="hero"
            className="relative overflow-hidden bg-gradient-to-b from-[#0B1536] via-[#1B3373] to-[#4F101D] text-white"
        >
            <ChristmasSnowfall />

            {/* Subtle Warm Candle Glow */}
            <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                aria-hidden="true"
            >
                <div className="absolute left-1/2 top-8 h-80 w-80 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl" />
            </div>

            {/* Generous top padding ensures content never hides behind floating navbar */}
            <div className="relative z-10 mx-auto max-w-2xl px-4 pb-12 pt-24 text-center sm:px-6 sm:pt-28 lg:max-w-3xl">
                <div className="mx-auto flex flex-col items-center">
                    <div className="rounded-full border-2 border-amber-300/60 bg-white/10 p-2.5 shadow-xl">
                        <Image
                            src={site.logoPath}
                            alt={`Logo ${site.churchName}`}
                            width={88}
                            height={88}
                            priority
                            className="h-20 w-20 object-contain sm:h-24 sm:w-24"
                        />
                    </div>

                    <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.22em] text-amber-300 sm:text-sm">
                        {site.churchName}
                    </p>
                    <p className="mt-1 text-xs text-blue-100/85 sm:text-sm">
                        {site.resortName} • {site.regionName}
                    </p>
                </div>

                {guestName && (
                    <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-slate-950/45 px-4 py-2 text-sm font-medium text-amber-50 backdrop-blur-sm">
                        <Sparkles className="h-4 w-4 text-amber-300" />
                        <span>
                            Khusus Yth.{' '}
                            <strong className="font-bold text-white">{guestName}</strong>
                        </span>
                    </div>
                )}

                <div className="mt-5">
                    <UlosDivider variant="dark" label={event.themeLabel} />
                </div>

                {/* Sanctuary Christmas Verse Card */}
                <div className="mt-3 rounded-3xl border border-amber-300/40 bg-slate-950/45 px-5 py-7 shadow-xl backdrop-blur-md sm:px-8">
                    <BethlehemStarMark className="mb-2" />

                    <blockquote className="font-serif text-xl font-semibold italic leading-relaxed text-amber-50 sm:text-2xl">
                        {event.themeVerse}
                    </blockquote>
                    <p className="mt-3 inline-block rounded-full border border-amber-300/35 bg-amber-400/15 px-4 py-1 text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
                        {event.themeReference}
                    </p>

                    <div className="mx-auto my-5 h-px w-24 bg-amber-300/40" />

                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
                        Sub-Tema Natal
                    </p>
                    <p className="mx-auto mt-2 max-w-prose text-base leading-relaxed text-blue-50/95">
                        {event.subTheme}
                    </p>
                </div>

                {/* Layout-Stable Countdown Timer */}
                <div className="mt-8">
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
                        Menghitung Hari Menuju Sukacita Natal
                    </p>
                    <div className="min-h-[84px]">
                        {mounted && countdown.isPast ? (
                            <div className="inline-flex min-h-[76px] items-center rounded-2xl border border-amber-300/45 bg-amber-400/15 px-6 py-4 text-base font-semibold text-amber-100">
                                Puji Tuhan, Perayaan Natal Telah / Sedang Berlangsung!
                            </div>
                        ) : (
                            <div className="grid grid-cols-4 gap-2 sm:gap-4">
                                {countdownUnits.map((unit) => (
                                    <div
                                        key={unit.label}
                                        className="relative min-w-0 overflow-hidden rounded-2xl border border-amber-300/40 bg-slate-950/55 px-1.5 py-3 shadow-md sm:px-3 sm:py-3.5"
                                    >
                                        <div
                                            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-crimson via-amber-400 to-emerald-600"
                                            aria-hidden="true"
                                        />
                                        <div className="font-serif text-xl font-bold tabular-nums text-amber-100 sm:text-3xl">
                                            {mounted ? String(unit.value).padStart(2, '0') : '--'}
                                        </div>
                                        <div className="mt-0.5 truncate text-[11px] font-semibold uppercase tracking-wider text-amber-200/90 sm:text-xs">
                                            {unit.label}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Event Date, Time, Venue & Google Maps Card */}
                <div className="parchment-card relative mt-8 overflow-hidden rounded-3xl border border-amber-300/70 p-6 text-left text-slate-900 shadow-sacred sm:p-7">
                    <div
                        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-crimson via-gold to-primary"
                        aria-hidden="true"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3.5">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-crimson">
                                Waktu & Lokasi Ibadah
                            </p>
                            <h2 className="font-serif text-xl font-bold text-primary">
                                Perayaan Natal Remaja & Naposobulung
                            </h2>
                        </div>
                        <span className="rounded-full bg-crimson px-3.5 py-1 text-xs font-bold text-amber-100">
                            Resmi Huria
                        </span>
                    </div>

                    <div className="mt-4 grid gap-4 text-base sm:grid-cols-2">
                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-crimson/10 text-crimson">
                                <Calendar className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-xs font-semibold text-slate-600">
                                    Hari / Tanggal
                                </p>
                                <p className="font-bold text-slate-900">{event.dayDateDisplay}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Clock className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-xs font-semibold text-slate-600">Pukul</p>
                                <p className="font-bold text-slate-900">{event.timeDisplay}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 sm:col-span-2">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-800/10 text-emerald-800">
                                <MapPin className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-xs font-semibold text-slate-600">
                                    Tempat Pelaksanaan
                                </p>
                                <p className="font-bold text-slate-900">{event.venueName}</p>
                                <p className="mt-0.5 text-sm leading-relaxed text-slate-700">
                                    {event.venueAddress}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 sm:col-span-2">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-900">
                                <Shirt className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-xs font-semibold text-slate-600">
                                    Nuansa Busana
                                </p>
                                <p className="text-sm font-medium text-slate-800 sm:text-base">
                                    {event.dressCode}
                                </p>
                            </div>
                        </div>
                    </div>

                    <a
                        href={event.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-crimson px-5 py-3 text-base font-bold text-white shadow-md transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
                    >
                        <MapPin className="h-5 w-5 text-amber-300" />
                        <span>Buka Lokasi di Google Maps</span>
                        <ExternalLink className="h-4 w-4 opacity-85" />
                    </a>

                    {/* Action Row: Google Calendar, iCal, and WhatsApp Helpdesk */}
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <a
                            href={googleCalendarUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-white/95 px-3 py-2 text-xs font-bold text-slate-900 shadow-sm transition-colors duration-200 hover:bg-amber-50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
                        >
                            <CalendarPlus className="h-4 w-4 text-emerald-700" />
                            <span>Google Calendar</span>
                        </a>

                        <a
                            href={icsCalendarUrl}
                            download="Jadwal-Natal-HKBP-Sei-Rampah.ics"
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-white/95 px-3 py-2 text-xs font-bold text-slate-900 shadow-sm transition-colors duration-200 hover:bg-amber-50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
                        >
                            <Download className="h-4 w-4 text-primary" />
                            <span>iCal / Apple</span>
                        </a>

                        <a
                            href={helpdeskWhatsAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50/90 px-3 py-2 text-xs font-bold text-emerald-900 shadow-sm transition-colors duration-200 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:text-sm"
                        >
                            <HelpCircle className="h-4 w-4 text-emerald-700" />
                            <span>Tanya Panitia</span>
                        </a>
                    </div>
                </div>
            </div>

            <FestiveWaveTransition />
        </section>
    );
};

export default HeroSection;
