import { NextResponse } from 'next/server';
import { getCandleCount, incrementCandleCount } from '@/lib/candles-store';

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
 * POST /api/candles — Lights a virtual Christmas candle and persists it to Supabase.
 */
export async function POST(): Promise<NextResponse> {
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
