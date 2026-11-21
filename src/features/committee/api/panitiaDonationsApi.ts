import type {
  DonationConfirmationEntry,
  DonationSummaryStats,
  DonationVerificationStatus,
} from '~types/natal';
import { requestPanitiaJson } from './panitiaApiHelpers';

export interface PanitiaDonationsResponse {
  donations: DonationConfirmationEntry[];
  stats: DonationSummaryStats;
}

const PANITIA_DONATIONS_ENDPOINT = '/api/panitia/donations';

const EMPTY_STATS: DonationSummaryStats = {
  totalCount: 0,
  pendingCount: 0,
  verifiedCount: 0,
  rejectedCount: 0,
  verifiedAmount: 0,
  pendingAmount: 0,
};

function normalizeResponse(
  data: Partial<PanitiaDonationsResponse>,
): PanitiaDonationsResponse {
  return {
    donations: Array.isArray(data.donations) ? data.donations : [],
    stats: data.stats ?? EMPTY_STATS,
  };
}

/**
 * Typed client API service for listing, verifying, and removing donation confirmations.
 */
export const panitiaDonationsApi = {
  async list(): Promise<PanitiaDonationsResponse> {
    const data = await requestPanitiaJson<Partial<PanitiaDonationsResponse>>(
      PANITIA_DONATIONS_ENDPOINT,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      },
      'Gagal memuat daftar konfirmasi sumbangan.',
    );
    return normalizeResponse(data);
  },

  async updateStatus(
    id: string,
    status: DonationVerificationStatus,
  ): Promise<PanitiaDonationsResponse> {
    const data = await requestPanitiaJson<Partial<PanitiaDonationsResponse>>(
      PANITIA_DONATIONS_ENDPOINT,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      },
      'Gagal memperbarui status verifikasi sumbangan.',
    );
    return normalizeResponse(data);
  },

  async remove(id: string): Promise<PanitiaDonationsResponse> {
    const data = await requestPanitiaJson<Partial<PanitiaDonationsResponse>>(
      `${PANITIA_DONATIONS_ENDPOINT}?id=${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      },
      'Gagal menghapus catatan konfirmasi sumbangan.',
    );
    return normalizeResponse(data);
  },
};
