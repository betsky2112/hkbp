import { NextResponse } from 'next/server';
import {
  deleteDonationConfirmation,
  getDonationStats,
  listDonationConfirmations,
  updateDonationStatus,
} from '@/lib/donations-store';
import {
  createPanitiaUnauthorizedResponse,
  getPanitiaSessionFromRequest,
} from '@/lib/panitia-auth';
import type { DonationVerificationStatus } from '@/types/natal';

export const dynamic = 'force-dynamic';

interface UpdateDonationBody {
  id?: unknown;
  status?: unknown;
}

function isValidStatus(value: unknown): value is DonationVerificationStatus {
  return value === 'pending' || value === 'verified' || value === 'rejected';
}

/**
 * GET /api/panitia/donations — Lists uploaded donation confirmations & signed proof URLs.
 * Protected by signed HttpOnly panitia session cookie.
 */
export async function GET(request: Request): Promise<NextResponse> {
  if (!getPanitiaSessionFromRequest(request)) {
    return createPanitiaUnauthorizedResponse();
  }

  try {
    const donations = await listDonationConfirmations();
    const stats = getDonationStats(donations);
    return NextResponse.json(
      { donations, stats },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[GET /api/panitia/donations] Failed to load donations:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar konfirmasi sumbangan.' },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/panitia/donations — Updates verification status (pending/verified/rejected).
 * Protected by signed HttpOnly panitia session cookie.
 */
export async function PATCH(request: Request): Promise<NextResponse> {
  if (!getPanitiaSessionFromRequest(request)) {
    return createPanitiaUnauthorizedResponse();
  }

  let body: UpdateDonationBody;
  try {
    body = (await request.json()) as UpdateDonationBody;
  } catch {
    return NextResponse.json(
      { error: 'Format JSON tidak valid.' },
      { status: 400 },
    );
  }

  const id = typeof body?.id === 'string' ? body.id.trim() : '';
  if (!id || id.length > 128) {
    return NextResponse.json(
      { error: 'Parameter id konfirmasi wajib valid.' },
      { status: 400 },
    );
  }

  if (!isValidStatus(body?.status)) {
    return NextResponse.json(
      { error: 'Status verifikasi tidak valid.' },
      { status: 400 },
    );
  }

  try {
    const donations = await updateDonationStatus(id, body.status);
    const stats = getDonationStats(donations);
    return NextResponse.json(
      { donations, stats },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[PATCH /api/panitia/donations] Failed to update status:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui status verifikasi sumbangan.' },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/panitia/donations?id=... — Removes a donation confirmation and its proof image.
 * Protected by signed HttpOnly panitia session cookie.
 */
export async function DELETE(request: Request): Promise<NextResponse> {
  if (!getPanitiaSessionFromRequest(request)) {
    return createPanitiaUnauthorizedResponse();
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim() ?? '';
  if (!id || id.length > 128) {
    return NextResponse.json(
      { error: 'Parameter id konfirmasi wajib valid.' },
      { status: 400 },
    );
  }

  try {
    const donations = await deleteDonationConfirmation(id);
    const stats = getDonationStats(donations);
    return NextResponse.json(
      { donations, stats },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[DELETE /api/panitia/donations] Failed to delete:', err);
    return NextResponse.json(
      { error: 'Gagal menghapus catatan konfirmasi sumbangan.' },
      { status: 500 },
    );
  }
}
