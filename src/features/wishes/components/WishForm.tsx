'use client';

import React, { useCallback, useState } from 'react';
import { CheckCircle2, Send, Users } from 'lucide-react';
import type { AttendanceStatus } from '~types/natal';
import type { CreateWishPayload } from '../api/wishesApi';

export interface WishFormProps {
    defaultName: string;
    isSubmitting: boolean;
    errorText: string | null;
    onSubmit: (payload: CreateWishPayload) => Promise<boolean>;
}

/**
 * Accessible RSVP & Christmas blessing form with 16px mobile inputs and 44px+ touch targets.
 */
export const WishForm: React.FC<WishFormProps> = ({
    defaultName,
    isSubmitting,
    errorText,
    onSubmit,
}) => {
    const [name, setName] = useState<string>(defaultName);
    const [domisili, setDomisili] = useState<string>('');
    const [attendance, setAttendance] = useState<AttendanceStatus>('belum_bisa');
    const [message, setMessage] = useState<string>('');
    const [website, setWebsite] = useState<string>('');

    const handleSubmit = useCallback(
        async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
            e.preventDefault();
            const ok = await onSubmit({
                name,
                domisili,
                attendance,
                message,
                website,
            });
            if (ok) {
                setMessage('');
                setWebsite('');
            }
        },
        [attendance, domisili, message, name, onSubmit, website],
    );

    return (
        <form
            onSubmit={(e) => void handleSubmit(e)}
            className="relative mt-6 overflow-hidden rounded-3xl border border-amber-300/80 bg-white p-5 shadow-card sm:p-7"
        >
            <div
                className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-gold to-crimson"
                aria-hidden="true"
            />

            {/* Hidden anti-spam honeypot field */}
            <div
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                aria-hidden="true"
            >
                <label htmlFor="wish-website">Website</label>
                <input
                    id="wish-website"
                    name="website"
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="wish-name"
                        className="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                        Nama Lengkap *
                    </label>
                    <input
                        id="wish-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={60}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama & Marga / Boru"
                        className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
                    />
                </div>

                <div>
                    <label
                        htmlFor="wish-domisili"
                        className="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                        Kota / Domisili *
                    </label>
                    <input
                        id="wish-domisili"
                        type="text"
                        required
                        minLength={2}
                        maxLength={50}
                        value={domisili}
                        onChange={(e) => setDomisili(e.target.value)}
                        placeholder="Contoh: Sei Rampah / Medan / Jakarta"
                        className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
                    />
                </div>
            </div>

            <div className="mt-4">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Konfirmasi Kehadiran *
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        onClick={() => setAttendance('hadir')}
                        className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:text-sm ${
                            attendance === 'hadir'
                                ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                                : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-emerald-600'
                        }`}
                    >
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>Hadir</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setAttendance('belum_bisa')}
                        className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm ${
                            attendance === 'belum_bisa'
                                ? 'border-primary bg-primary text-white shadow-sm'
                                : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-primary'
                        }`}
                    >
                        <Users className="h-4 w-4 shrink-0" />
                        <span>Belum Bisa Hadir</span>
                    </button>
                </div>
            </div>

            <div className="mt-4">
                <label
                    htmlFor="wish-message"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                    Ucapan Selamat Natal & Doa *
                </label>
                <textarea
                    id="wish-message"
                    required
                    minLength={5}
                    maxLength={350}
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan ucapan Natal atau doa untuk kesuksesan Natal Naposobulung..."
                    className="w-full resize-none rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
                />
                <p className="mt-1 text-right text-xs font-medium text-slate-600">
                    {message.length}/350 karakter
                </p>
            </div>

            {errorText && (
                <div
                    role="alert"
                    className="mt-3 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
                >
                    {errorText}
                </div>
            )}

            <button
                type="submit"
                disabled={isSubmitting}
                className="mt-4 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-crimson px-5 py-3 text-base font-bold text-white shadow-md transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Send className="h-4 w-4 text-amber-300" />
                <span>{isSubmitting ? 'Mengirim Ucapan...' : 'Kirim Ucapan & Doa'}</span>
            </button>
        </form>
    );
};

export default WishForm;
