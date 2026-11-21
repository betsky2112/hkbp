import { NextResponse } from 'next/server';
import { readDonationProofBytes } from '@/lib/donations-store';
import {
  createPanitiaUnauthorizedResponse,
  getPanitiaSessionFromRequest,
} from '@/lib/panitia-auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/panitia/donations/proof?id=... — Streams a private transfer proof image
 * strictly to authenticated committee sessions.
 */
export async function GET(request: Request): Promise<NextResponse> {
  if (!getPanitiaSessionFromRequest(request)) {
    return createPanitiaUnauthorizedResponse();
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim() ?? '';
  if (!id || id.length > 128) {
    return NextResponse.json(
      { error: 'Parameter id bukti transfer tidak valid.' },
      { status: 400 },
    );
  }

  try {
    const proof = await readDonationProofBytes(id);
    if (!proof) {
      return NextResponse.json(
        { error: 'Bukti transfer tidak ditemukan.' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return new NextResponse(Buffer.from(proof.bytes), {
      status: 200,
      headers: {
        'Content-Type': proof.mimeType,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline',
      },
    });
  } catch (err) {
    console.error('[GET /api/panitia/donations/proof] Failed:', err);
    return NextResponse.json(
      { error: 'Gagal memuat gambar bukti transfer.' },
      { status: 500 },
    );
  }
}
