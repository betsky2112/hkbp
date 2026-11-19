import type { InvitedGuestEntry } from '~types/natal';

export interface GuestsListResponse {
  guests: InvitedGuestEntry[];
}

export interface AddGuestsResponse {
  guests: InvitedGuestEntry[];
  addedCount: number;
}

interface ApiErrorPayload {
  error?: string;
}

export class PanitiaUnauthorizedError extends Error {
  public readonly status = 401;

  public constructor(message: string) {
    super(message);
    this.name = 'PanitiaUnauthorizedError';
  }
}

const PANITIA_GUESTS_ENDPOINT = '/api/panitia/guests';

function throwApiError(response: Response, data: ApiErrorPayload, fallback: string): never {
  const message = data.error ?? fallback;
  if (response.status === 401) {
    throw new PanitiaUnauthorizedError(message);
  }
  throw new Error(message);
}

/**
 * Typed client API service for managing the permanent committee guest list in Supabase.
 */
export const panitiaGuestsApi = {
  async list(): Promise<GuestsListResponse> {
    const response = await fetch(PANITIA_GUESTS_ENDPOINT, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    const data = (await response.json().catch(() => ({}))) as GuestsListResponse &
      ApiErrorPayload;

    if (!response.ok) {
      throwApiError(response, data, 'Gagal memuat daftar tamu undangan panitia.');
    }

    return { guests: Array.isArray(data.guests) ? data.guests : [] };
  },

  async addBatch(names: string[]): Promise<AddGuestsResponse> {
    const response = await fetch(PANITIA_GUESTS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ names }),
    });

    const data = (await response.json().catch(() => ({}))) as AddGuestsResponse &
      ApiErrorPayload;

    if (!response.ok) {
      throwApiError(response, data, 'Gagal menyimpan daftar tamu ke database.');
    }

    return data;
  },

  async remove(guestId: string): Promise<GuestsListResponse> {
    const response = await fetch(
      `${PANITIA_GUESTS_ENDPOINT}?id=${encodeURIComponent(guestId)}`,
      {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      },
    );

    const data = (await response.json().catch(() => ({}))) as GuestsListResponse &
      ApiErrorPayload;

    if (!response.ok) {
      throwApiError(response, data, 'Gagal menghapus tamu dari daftar.');
    }

    return { guests: Array.isArray(data.guests) ? data.guests : [] };
  },
};
