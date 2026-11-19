import { NextResponse } from 'next/server';
import {
  addInvitedGuests,
  deleteInvitedGuest,
  getInvitedGuests,
} from '@/lib/guests-store';
import { getPanitiaSessionFromRequest } from '@/lib/panitia-auth';

export const dynamic = 'force-dynamic';

const MAX_BATCH_GUEST_NAMES = 200;

interface AddGuestsBody {
  name?: unknown;
  names?: unknown;
}

function unauthorizedResponse(): NextResponse {
  return NextResponse.json(
    {
      error:
        'Akses ditolak. Sesi panitia tidak valid atau telah berakhir, silakan masuk kembali.',
    },
    { status: 401, headers: { 'Cache-Control': 'no-store' } },
  );
}

/**
 * GET /api/panitia/guests — Returns all permanently stored committee invited guests.
 * Protected by signed HttpOnly panitia session cookie.
 */
export async function GET(request: Request): Promise<NextResponse> {
  if (!getPanitiaSessionFromRequest(request)) {
    return unauthorizedResponse();
  }

  try {
    const guests = await getInvitedGuests();
    return NextResponse.json(
      { guests },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[GET /api/panitia/guests] Failed to load guests:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar tamu undangan panitia.' },
      { status: 500 },
    );
  }
}

/**
 * POST /api/panitia/guests — Persists single or batch guest names using service role.
 * Protected by signed HttpOnly panitia session cookie.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!getPanitiaSessionFromRequest(request)) {
    return unauthorizedResponse();
  }

  let body: AddGuestsBody;
  try {
    body = (await request.json()) as AddGuestsBody;
  } catch {
    return NextResponse.json(
      { error: 'Format JSON tidak valid.' },
      { status: 400 },
    );
  }

  const rawNames: string[] = [];
  if (typeof body?.name === 'string') {
    rawNames.push(body.name);
  }
  if (Array.isArray(body?.names)) {
    for (const item of body.names) {
      if (typeof item === 'string') {
        rawNames.push(item);
      }
      if (rawNames.length >= MAX_BATCH_GUEST_NAMES) {
        break;
      }
    }
  }

  if (rawNames.length === 0) {
    return NextResponse.json(
      { error: 'Masukkan minimal 1 nama tamu undangan yang valid.' },
      { status: 400 },
    );
  }

  try {
    const { guests, addedCount } = await addInvitedGuests(rawNames);
    return NextResponse.json(
      { guests, addedCount },
      { status: 201, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[POST /api/panitia/guests] Failed to save guests:', err);
    return NextResponse.json(
      { error: 'Gagal menyimpan daftar tamu undangan ke database.' },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/panitia/guests?id=... — Removes a saved guest using service role.
 * Protected by signed HttpOnly panitia session cookie.
 */
export async function DELETE(request: Request): Promise<NextResponse> {
  if (!getPanitiaSessionFromRequest(request)) {
    return unauthorizedResponse();
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim() ?? '';

  if (!id || id.length > 128) {
    return NextResponse.json(
      { error: 'Parameter id tamu wajib valid.' },
      { status: 400 },
    );
  }

  try {
    const guests = await deleteInvitedGuest(id);
    return NextResponse.json(
      { guests },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[DELETE /api/panitia/guests] Failed to delete guest:', err);
    return NextResponse.json(
      { error: 'Gagal menghapus tamu dari daftar undangan.' },
      { status: 500 },
    );
  }
}
