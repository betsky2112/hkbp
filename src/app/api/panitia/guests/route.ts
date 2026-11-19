import { NextResponse } from 'next/server';
import {
  addInvitedGuests,
  deleteInvitedGuest,
  getInvitedGuests,
} from '@/lib/guests-store';

export const dynamic = 'force-dynamic';

interface AddGuestsBody {
  name?: unknown;
  names?: unknown;
}

/**
 * GET /api/panitia/guests — Returns all permanently stored committee invited guests.
 */
export async function GET(): Promise<NextResponse> {
  try {
    const guests = await getInvitedGuests();
    return NextResponse.json({ guests }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/panitia/guests] Failed to load guests:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar tamu undangan panitia.' },
      { status: 500 },
    );
  }
}

/**
 * POST /api/panitia/guests — Persists single or batch guest names to Supabase.
 */
export async function POST(request: Request): Promise<NextResponse> {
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
    return NextResponse.json({ guests, addedCount }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/panitia/guests] Failed to save guests:', err);
    return NextResponse.json(
      { error: 'Gagal menyimpan daftar tamu undangan ke database.' },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/panitia/guests?id=... — Removes a saved guest from Supabase.
 */
export async function DELETE(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim() ?? '';

  if (!id) {
    return NextResponse.json(
      { error: 'Parameter id tamu wajib disertakan.' },
      { status: 400 },
    );
  }

  try {
    const guests = await deleteInvitedGuest(id);
    return NextResponse.json({ guests }, { status: 200 });
  } catch (err) {
    console.error('[DELETE /api/panitia/guests] Failed to delete guest:', err);
    return NextResponse.json(
      { error: 'Gagal menghapus tamu dari daftar undangan.' },
      { status: 500 },
    );
  }
}
