import type { AttendanceStatus, WishEntry, WishReactionType } from '~types/natal';

export interface CreateWishPayload {
  name: string;
  domisili: string;
  attendance: AttendanceStatus;
  message: string;
  website?: string;
}

export interface WishStatsSummary {
  total: number;
  hadirCount: number;
  belumBisaCount: number;
}

export interface WishesListResponse {
  wishes: WishEntry[];
  stats: WishStatsSummary;
}

export interface CreateWishResponse {
  wish: WishEntry;
  stats: WishStatsSummary;
}

export interface ReactWishResponse {
  wish: WishEntry;
}

interface ApiErrorPayload {
  error?: string;
}

const WISHES_ENDPOINT = '/api/wishes';
const WISHES_REACTIONS_ENDPOINT = '/api/wishes/reactions';

/**
 * Typed client API service for fetching and submitting Christmas greetings & RSVPs.
 */
export const wishesApi = {
  async list(): Promise<WishesListResponse> {
    const response = await fetch(WISHES_ENDPOINT, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      const errBody = (await response.json().catch(() => ({}))) as ApiErrorPayload;
      throw new Error(
        errBody.error ?? 'Gagal memuat daftar ucapan dan kehadiran.',
      );
    }

    return (await response.json()) as WishesListResponse;
  },

  async create(payload: CreateWishPayload): Promise<CreateWishResponse> {
    const response = await fetch(WISHES_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => ({}))) as CreateWishResponse &
      ApiErrorPayload;

    if (!response.ok) {
      throw new Error(
        data.error ?? 'Gagal mengirim ucapan. Coba periksa kembali isian Anda.',
      );
    }

    return data;
  },

  async react(
    wishId: string,
    type: WishReactionType,
  ): Promise<ReactWishResponse> {
    const response = await fetch(WISHES_REACTIONS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wishId, type }),
    });

    const data = (await response.json().catch(() => ({}))) as ReactWishResponse &
      ApiErrorPayload;

    if (!response.ok) {
      throw new Error(data.error ?? 'Gagal menyimpan reaksi ucapan.');
    }

    return data;
  },
};
