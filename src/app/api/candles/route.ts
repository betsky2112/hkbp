import { NextResponse } from 'next/server';
import { getCandleCount, incrementCandleCount } from '@/lib/candles-store';
import {
  createRateLimitErrorResponse,
  extractClientIp,
  getCandlesRateLimiter,
  isHoneypotTriggered,
} from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/**
 * GET /api/candles — Returns the real total number of lit virtual Christmas candles.
 */
export async function GET(): Promise<NextResponse> {
  try {
    const count = await getCandleCount();
    return NextResponse.json({ count }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/candles] Failed to load candle count:', err);
    return NextResponse.json(
      { error: 'Gagal memuat jumlah lilin Natal.' },
      { status: 500 },
    );
  }
}

/**
 * POST /api/candles — Applies anti-spam checks (rate limit + honeypot), lights a virtual
 * Christmas candle, and persists it to Supabase.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const clientIp = extractClientIp(request);
  const rateLimit = getCandlesRateLimiter().check(clientIp);
  if (!rateLimit.allowed) {
    return createRateLimitErrorResponse(
      rateLimit,
      'Terlalu banyak permintaan penyalaan lilin dari perangkat Anda. Mohon tunggu sebentar.',
    );
  }

  let body: unknown = null;
  try {
    const rawText = await request.text();
    if (rawText.trim().length > 0) {
      body = JSON.parse(rawText);
    }
  } catch {
    return NextResponse.json(
      { error: 'Format JSON tidak valid.' },
      { status: 400 },
    );
  }

  // Silent anti-bot rejection: pretend success without writing anything to storage.
  if (isHoneypotTriggered(body)) {
    return NextResponse.json({ count: 1 }, { status: 201 });
  }

  try {
    const count = await incrementCandleCount();
    return NextResponse.json({ count }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/candles] Failed to increment candle count:', err);
    return NextResponse.json(
      { error: 'Gagal menyalakan lilin Natal.' },
      { status: 500 },
    );
  }
}
