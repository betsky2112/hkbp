import { NextResponse } from 'next/server';

interface VerifyPinBody {
  pin?: unknown;
}

const DEFAULT_COMMITTEE_PIN = 'NHKBP2026';

function getConfiguredPin(): string {
  const fromEnv = process.env.COMMITTEE_ACCESS_PIN?.trim();
  return fromEnv && fromEnv.length > 0 ? fromEnv : DEFAULT_COMMITTEE_PIN;
}

/**
 * POST /api/panitia/verify
 * Validates the Committee Access PIN server-side so the secret is never exposed in client bundles.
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

    const expectedPin = getConfiguredPin();
    const isMatch =
      submittedPin.toUpperCase() === expectedPin.toUpperCase();

    if (!isMatch) {
      return NextResponse.json(
        {
          authorized: false,
          error: 'Kode akses panitia tidak sesuai. Silakan hubungi Sekretaris Panitia.',
        },
        { status: 401 },
      );
    }

    return NextResponse.json({ authorized: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { authorized: false, error: 'Format permintaan tidak valid.' },
      { status: 400 },
    );
  }
}
