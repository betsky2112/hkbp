import { NextResponse } from 'next/server';
import {
  attachPanitiaSessionCookie,
  clearPanitiaSessionCookie,
  createPanitiaSessionToken,
  getPanitiaSessionFromRequest,
  verifyCommitteePin,
} from '@/lib/panitia-auth';

export const dynamic = 'force-dynamic';

interface VerifyPinBody {
  pin?: unknown;
}

/**
 * GET /api/panitia/verify
 * Checks whether the caller holds a valid signed HttpOnly committee session cookie.
 */
export async function GET(request: Request): Promise<NextResponse> {
  const session = getPanitiaSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { authorized: false },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return NextResponse.json(
    { authorized: true },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}

/**
 * POST /api/panitia/verify
 * Validates the Committee Access PIN server-side using timing-safe comparison
 * and issues a signed HttpOnly session cookie.
 */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as VerifyPinBody;
    const submittedPin =
      typeof body.pin === 'string' ? body.pin.trim() : '';

    if (!submittedPin) {
      return NextResponse.json(
        { authorized: false, error: 'Kode akses panitia wajib diisi.' },
        { status: 400 },
      );
    }

    const isMatch = verifyCommitteePin(submittedPin);

    if (!isMatch) {
      return NextResponse.json(
        {
          authorized: false,
          error:
            'Kode akses panitia tidak sesuai. Silakan hubungi Sekretaris Panitia.',
        },
        { status: 401 },
      );
    }

    const sessionToken = createPanitiaSessionToken();
    const response = NextResponse.json(
      { authorized: true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
    attachPanitiaSessionCookie(response, sessionToken);
    return response;
  } catch (err) {
    if (err instanceof Error && err.message.includes('PANITIA_SESSION_SECRET')) {
      console.error('[POST /api/panitia/verify] Missing session secret:', err.message);
      return NextResponse.json(
        {
          authorized: false,
          error: 'Konfigurasi keamanan sesi panitia di server belum lengkap.',
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { authorized: false, error: 'Format permintaan tidak valid.' },
      { status: 400 },
    );
  }
}

/**
 * DELETE /api/panitia/verify
 * Clears the signed HttpOnly committee session cookie (logout / lock portal).
 */
export async function DELETE(): Promise<NextResponse> {
  const response = NextResponse.json(
    { authorized: false },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
  clearPanitiaSessionCookie(response);
  return response;
}
