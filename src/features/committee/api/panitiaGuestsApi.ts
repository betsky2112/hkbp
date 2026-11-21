import type { InvitedGuestEntry } from '~types/natal';
import {
  PanitiaUnauthorizedError,
  requestPanitiaJson,
} from './panitiaApiHelpers';

export { PanitiaUnauthorizedError };

export interface GuestsListResponse {
  guests: InvitedGuestEntry[];
}

export interface AddGuestsResponse {
  guests: InvitedGuestEntry[];
  addedCount: number;
}

const PANITIA_GUESTS_ENDPOINT = '/api/panitia/guests';

/**
 * Typed client API service for managing the permanent committee guest list in Supabase.
 */
export const panitiaGuestsApi = {
  async list(): Promise<GuestsListResponse> {
    const data = await requestPanitiaJson<Partial<GuestsListResponse>>(
      PANITIA_GUESTS_ENDPOINT,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      },
      'Gagal memuat daftar tamu undangan panitia.',
    );

    return { guests: Array.isArray(data.guests) ? data.guests : [] };
  },

  async addBatch(names: string[]): Promise<AddGuestsResponse> {
    return requestPanitiaJson<AddGuestsResponse>(
      PANITIA_GUESTS_ENDPOINT,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ names }),
      },
      'Gagal menyimpan daftar tamu ke database.',
    );
  },

  async remove(guestId: string): Promise<GuestsListResponse> {
    const data = await requestPanitiaJson<Partial<GuestsListResponse>>(
      `${PANITIA_GUESTS_ENDPOINT}?id=${encodeURIComponent(guestId)}`,
      {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      },
      'Gagal menghapus tamu dari daftar.',
    );

    return { guests: Array.isArray(data.guests) ? data.guests : [] };
  },
};
