import { NextResponse } from 'next/server';
import {
  createDonationConfirmation,
  MAX_PROOF_FILE_BYTES,
  validateDonationInput,
  validateDonationProofFile,
} from '@/lib/donations-store';
import {
  createRateLimitErrorResponse,
  extractClientIp,
  getDonationsRateLimiter,
  isHoneypotTriggered,
} from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/**
 * POST /api/donations — Validates multipart transfer proof upload, prevents spam,
 * stores the receipt privately, and returns a short confirmation code for WhatsApp notification.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const clientIp = extractClientIp(request);
  const rateLimit = getDonationsRateLimiter().check(clientIp);
  if (!rateLimit.allowed) {
    return createRateLimitErrorResponse(
      rateLimit,
      'Terlalu banyak unggahan bukti transfer dalam waktu singkat. Mohon tunggu 1 menit lalu coba lagi.',
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Format pengiriman bukti transfer tidak valid.' },
      { status: 400 },
    );
  }

  const honeypotPayload = {
    website: formData.get('website'),
    company: formData.get('company'),
  };
  if (isHoneypotTriggered(honeypotPayload)) {
    return NextResponse.json(
      {
        confirmation: {
          id: 'donation-accepted',
          confirmationCode: 'NTL-000000',
          donorName: 'Tamu Undangan',
          amount: 100000,
          bankId: 'bni',
          bankName: 'Bank BNI',
          note: '',
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const validation = validateDonationInput({
    donorName: formData.get('donorName'),
    amount: formData.get('amount'),
    bankId: formData.get('bankId'),
    note: formData.get('note'),
  });

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const proofField = formData.get('proof');
  if (
    !proofField ||
    typeof proofField === 'string' ||
    typeof proofField.arrayBuffer !== 'function'
  ) {
    return NextResponse.json(
      { error: 'Mohon pilih foto bukti transfer terlebih dahulu.' },
      { status: 400 },
    );
  }

  if (proofField.size <= 0) {
    return NextResponse.json(
      { error: 'File bukti transfer kosong atau tidak valid.' },
      { status: 400 },
    );
  }

  if (proofField.size > MAX_PROOF_FILE_BYTES) {
    return NextResponse.json(
      { error: 'Ukuran foto bukti transfer maksimal 5 MB.' },
      { status: 400 },
    );
  }

  const proofBytes = new Uint8Array(await proofField.arrayBuffer());
  const proofValidation = validateDonationProofFile(proofBytes);
  if (!proofValidation.ok) {
    return NextResponse.json({ error: proofValidation.error }, { status: 400 });
  }

  try {
    const saved = await createDonationConfirmation(
      validation.data,
      proofBytes,
      proofValidation.meta,
    );

    return NextResponse.json(
      {
        confirmation: {
          id: saved.id,
          confirmationCode: saved.confirmationCode,
          donorName: saved.donorName,
          amount: saved.amount,
          bankId: saved.bankId,
          bankName: saved.bankName,
          note: saved.note,
          status: saved.status,
          createdAt: saved.createdAt,
        },
      },
      { status: 201, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[POST /api/donations] Failed to save confirmation:', err);
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Terjadi kesalahan saat menyimpan bukti transfer Anda.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
