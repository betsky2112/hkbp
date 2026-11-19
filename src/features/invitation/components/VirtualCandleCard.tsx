'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Flame, Sparkles } from 'lucide-react';
import { UlosDivider } from '~components/ui';

const STORAGE_KEY = 'nhkbp_virtual_candle_lit_v2';

export interface VirtualCandleCardProps {
  initialCount?: number;
  onNotify?: (message: string) => void;
}

interface CandleApiResponse {
  count?: number;
}

/**
 * Interactive Christmas Candle Lighting ceremony card.
 * Guests can light a virtual candle persisted in Supabase PostgreSQL.
 */
export const VirtualCandleCard: React.FC<VirtualCandleCardProps> = ({
  initialCount = 0,
  onNotify,
}) => {
  const [isLit, setIsLit] = useState(false);
  const [count, setCount] = useState<number>(initialCount);
  const [isLighting, setIsLighting] = useState(false);
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  useEffect(() => {
    setCount(initialCount);
  }, [initialCount]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'true') {
        setIsLit(true);
      }
    }

    let active = true;
    fetch('/api/candles', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? (res.json() as Promise<CandleApiResponse>) : null))
      .then((data) => {
        if (active && data && typeof data.count === 'number') {
          setCount(data.count);
        }
      })
      .catch(() => {
        // Keep initial server-rendered count if client refresh fails.
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLightCandle = useCallback(async (): Promise<void> => {
    if (isLit || isLighting) {
      if (isLit) {
        onNotify?.('Lilin Natal Anda sudah menyala. Terang Kristus senantiasa menyertai Anda!');
      }
      return;
    }

    setIsLighting(true);
    setIsLit(true);
    setCount((prev) => prev + 1);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, 'true');
    }
    onNotify?.('Puji Tuhan! Lilin Natal Anda telah dinyalakan. Terang Kristus menyinari kita semua.');

    try {
      const response = await fetch('/api/candles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ website: websiteHoneypot }),
      });
      if (response.ok) {
        const data = (await response.json()) as CandleApiResponse;
        if (typeof data.count === 'number') {
          setCount(data.count);
        }
      }
    } catch {
      // Optimistic increment remains visible if network drops momentarily.
    } finally {
      setIsLighting(false);
    }
  }, [isLighting, isLit, onNotify, websiteHoneypot]);

  return (
    <div className="parchment-card relative mx-auto my-10 max-w-2xl overflow-hidden rounded-3xl border border-amber-300/80 p-6 text-center text-slate-900 shadow-sacred sm:p-8 lg:max-w-3xl">
      <div
        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-400 via-crimson to-primary"
        aria-hidden="true"
      />

      <UlosDivider label="Prosesi Natal" />

      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
        <Sparkles className="h-3.5 w-3.5 text-amber-600" />
        Penyalaan Lilin Natal Digital
      </span>

      <h3 className="mt-2 font-serif text-2xl font-bold text-primary sm:text-3xl">
        Nyalakan Lilin Damai Sejahtera
      </h3>

      <p className="mx-auto mt-2 max-w-prose text-sm leading-relaxed text-slate-700 sm:text-base">
        Mari bersama menyambut kelahiran Sang Juru Selamat. Nyalakan lilin Anda sebagai wujud komitmen membawa terang dan damai Kristus di tengah keluarga, gereja, dan masyarakat.
      </p>

      {/* Interactive Candle Graphic */}
      <div className="relative my-6 flex flex-col items-center justify-center">
        {/* Glow halo behind flame */}
        <div
          className={`pointer-events-none absolute -top-8 h-32 w-32 rounded-full transition-opacity duration-700 ${
            isLit
              ? 'bg-amber-400/35 opacity-100 blur-2xl'
              : 'opacity-0'
          }`}
          aria-hidden="true"
        />

        {/* Animated Flame SVG */}
        <div className="relative flex h-20 w-16 items-center justify-center">
          {isLit ? (
            <svg
              width="44"
              height="58"
              viewBox="0 0 44 58"
              fill="none"
              className="drop-shadow-[0_0_12px_rgba(245,158,11,0.85)] animate-pulse"
              aria-label="Api lilin menyala terang"
            >
              {/* Outer flame */}
              <path
                d="M22 2C22 2 38 20 38 38C38 48 30 56 22 56C14 56 6 48 6 38C6 20 22 2 22 2Z"
                fill="url(#outerFlame)"
              />
              {/* Core flame */}
              <path
                d="M22 16C22 16 30 28 30 39C30 46 26 51 22 51C18 51 14 46 14 39C14 28 22 16 22 16Z"
                fill="url(#innerFlame)"
              />
              {/* Inner hot spark */}
              <ellipse cx="22" cy="42" rx="4" ry="7" fill="#FFFBEB" />
              <defs>
                <linearGradient id="outerFlame" x1="22" y1="2" x2="22" y2="56" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F59E0B" />
                  <stop offset="0.65" stopColor="#EA580C" />
                  <stop offset="1" stopColor="#B91C1C" />
                </linearGradient>
                <linearGradient id="innerFlame" x1="22" y1="16" x2="22" y2="51" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FEF08A" />
                  <stop offset="1" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
            </svg>
          ) : (
            <div className="flex flex-col items-center">
              <span className="h-3 w-1 rounded-full bg-slate-400" />
              <span className="h-1.5 w-1.5 rounded-full bg-slate-500 opacity-60" />
            </div>
          )}
        </div>

        {/* Candle Body */}
        <div className="relative -mt-1 flex flex-col items-center">
          <div className="h-24 w-12 rounded-t-lg border-2 border-amber-200/80 bg-gradient-to-b from-amber-50 via-white to-amber-100 shadow-md">
            <div className="mx-auto mt-2 h-16 w-1 rounded-full bg-amber-200/50" />
          </div>
          {/* Candle Base Plate */}
          <div className="h-4 w-28 rounded-full border border-amber-400/80 bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 shadow-lg" />
        </div>

        {/* Counter Badge */}
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white/90 px-4 py-1.5 text-xs font-bold text-slate-800 shadow-sm sm:text-sm">
          <Flame className="h-4 w-4 text-amber-500" />
          <span>
            <strong className="font-extrabold text-crimson">{count}</strong> Lilin Telah Dinyalakan Jemaat
          </span>
        </div>
      </div>

      {/* Form & Button to light with hidden anti-spam honeypot */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleLightCandle();
        }}
        className="inline-block"
      >
        <div
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          aria-hidden="true"
        >
          <label htmlFor="candle-website">Website</label>
          <input
            id="candle-website"
            name="website"
            type="text"
            value={websiteHoneypot}
            onChange={(e) => setWebsiteHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <button
          type="submit"
          disabled={isLighting}
          className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold shadow-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 sm:text-base ${
            isLit
              ? 'border border-amber-400/80 bg-amber-100/90 text-amber-900'
              : 'bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-600 text-slate-950 hover:brightness-105 active:brightness-95'
          }`}
        >
          <Flame className={`h-5 w-5 ${isLit ? 'text-amber-600' : 'text-slate-950'}`} />
          <span>{isLit ? 'Lilin Anda Sedang Menyala' : 'Nyalakan Lilin Natal Saya'}</span>
        </button>
      </form>

      {/* Scripture quote */}
      <blockquote className="mt-5 border-t border-amber-200/60 pt-4 font-serif text-sm italic text-slate-700 sm:text-base">
        &ldquo;Terang itu bercahaya di dalam kegelapan dan kegelapan itu tidak menguasainya.&rdquo;
        <span className="mt-1 block font-sans text-xs font-bold not-italic uppercase tracking-wider text-crimson">
          Yohanes 1 : 5
        </span>
      </blockquote>
    </div>
  );
};

export default VirtualCandleCard;
