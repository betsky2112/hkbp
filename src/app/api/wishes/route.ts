import { NextResponse } from 'next/server';
import {
  addWish,
  getWishes,
  getWishStats,
  validateWishInput,
} from '@/lib/wishes-store';

export const dynamic = 'force-dynamic';

/**
 * GET /api/wishes — Returns all recorded Christmas greetings & Pangaranto RSVP statistics.
 */
export async function GET(): Promise<NextResponse> {
  try {
    const wishes = await getWishes();
    const stats = getWishStats(wishes);
    return NextResponse.json({ wishes, stats }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/wishes] Failed to load wishes:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar ucapan dan kehadiran.' },
      { status: 500 },
    );
  }
}

/**
 * POST /api/wishes — Validates and stores a new Christmas greeting & attendance confirmation.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Format JSON tidak valid.' },
      { status: 400 },
    );
  }

  const validation = validateWishInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const wish = await addWish(validation.data);
    const allWishes = await getWishes();
    const stats = getWishStats(allWishes);
    return NextResponse.json({ wish, stats }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/wishes] Failed to save wish:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan ucapan Anda.' },
      { status: 500 },
    );
  }
}
