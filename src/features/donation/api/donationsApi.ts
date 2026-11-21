import type { DonationConfirmationEntry } from '~types/natal';

export interface UploadDonationProofPayload {
  donorName: string;
  amount: number;
  bankId: string;
  note?: string;
  proof: File;
  website?: string;
}

export interface UploadDonationProofResponse {
  confirmation: Omit<DonationConfirmationEntry, 'proofPath' | 'proofSignedUrl'>;
}

interface ApiErrorPayload {
  error?: string;
}

const DONATIONS_ENDPOINT = '/api/donations';

/**
 * Typed client API service for uploading a transfer receipt & creating a confirmation record.
 */
export const donationsApi = {
  async uploadConfirmation(
    payload: UploadDonationProofPayload,
  ): Promise<UploadDonationProofResponse> {
    const formData = new FormData();
    formData.append('donorName', payload.donorName);
    formData.append('amount', String(payload.amount));
    formData.append('bankId', payload.bankId);
    formData.append('note', payload.note ?? '');
    formData.append('proof', payload.proof);
    if (payload.website) {
      formData.append('website', payload.website);
    }

    const response = await fetch(DONATIONS_ENDPOINT, {
      method: 'POST',
      body: formData,
    });

    const data = (await response
      .json()
      .catch(() => ({}))) as UploadDonationProofResponse & ApiErrorPayload;

    if (!response.ok || !data.confirmation) {
      throw new Error(
        data.error ??
          'Gagal mengunggah bukti transfer. Silakan coba lagi atau kirim langsung lewat WhatsApp.',
      );
    }

    return data;
  },
};
