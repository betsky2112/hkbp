import { NextResponse } from 'next/server';
import { incrementWishReaction } from '@/lib/wishes-store';
import type { WishReactionType } from '@/types/natal';

export const dynamic = 'force-dynamic';

interface ReactionRequestBody {
  wishId?: unknown;
  type?: unknown;
}

/**
 * POST /api/wishes/reactions — Increments "Amin 🙏" or "Kasih ❤️" reaction count in Supabase.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let body: ReactionRequestBody;
  try {
    body = (await request.json()) as ReactionRequestBody;
  } catch {
    return NextResponse.json(
      { error: 'Format JSON tidak valid.' },
      { status: 400 },
    );
  }

  const wishId = typeof body?.wishId === 'string' ? body.wishId.trim() : '';
  const type = body?.type;

  if (!wishId || (type !== 'amin' && type !== 'love')) {
    return NextResponse.json(
      { error: 'Parameter wishId dan tipe reaksi (amin / love) wajib valid.' },
      { status: 400 },
    );
  }

  try {
    const updatedWish = await incrementWishReaction(
      wishId,
      type as WishReactionType,
    );

    if (!updatedWish) {
      return NextResponse.json(
        { error: 'Ucapan tidak ditemukan.' },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { wish: updatedWish },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[POST /api/wishes/reactions] Failed to record reaction:', err);
    return NextResponse.json(
      { error: 'Gagal menyimpan reaksi ucapan.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
