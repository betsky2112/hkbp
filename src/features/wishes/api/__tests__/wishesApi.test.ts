import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { wishesApi, type CreateWishPayload } from '../wishesApi';
import type { WishEntry } from '~types/natal';

const SAMPLE_WISH: WishEntry = {
  id: 'wish-test-1',
  name: 'Togu Simanjuntak',
  domisili: 'Jakarta Selatan',
  attendance: 'hadir',
  message: 'Selamat Natal NHKBP! Sampai bertemu di Bona Pasogit.',
  createdAt: '2026-12-01T10:00:00.000Z',
};

describe('wishesApi', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('lists wishes and stats on HTTP 200', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          wishes: [SAMPLE_WISH],
          stats: { total: 1, hadirCount: 1, belumBisaCount: 0 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const data = await wishesApi.list();

    expect(mockFetch).toHaveBeenCalledWith('/api/wishes', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    expect(data.wishes).toEqual([SAMPLE_WISH]);
    expect(data.stats.hadirCount).toBe(1);
  });

  it('throws descriptive API error when list() receives non-OK response', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Database sementara sibuk.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }),
    ) as unknown as typeof fetch;

    await expect(wishesApi.list()).rejects.toThrow('Database sementara sibuk.');
  });

  it('creates a wish and returns wish + stats on HTTP 201', async () => {
    const payload: CreateWishPayload = {
      name: SAMPLE_WISH.name,
      domisili: SAMPLE_WISH.domisili,
      attendance: SAMPLE_WISH.attendance,
      message: SAMPLE_WISH.message,
    };

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          wish: SAMPLE_WISH,
          stats: { total: 2, hadirCount: 2, belumBisaCount: 0 },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const result = await wishesApi.create(payload);

    expect(mockFetch).toHaveBeenCalledWith('/api/wishes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(result.wish.id).toBe(SAMPLE_WISH.id);
    expect(result.stats.total).toBe(2);
  });

  it('throws server validation error when create() returns 400', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Nama wajib diisi minimal 2 karakter.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }),
    ) as unknown as typeof fetch;

    await expect(
      wishesApi.create({
        name: 'A',
        domisili: 'Medan',
        attendance: 'hadir',
        message: 'Selamat Natal semua!',
      }),
    ).rejects.toThrow('Nama wajib diisi minimal 2 karakter.');
  });

  it('falls back to default Indonesian error message if error body cannot be parsed', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response('Bad Gateway', { status: 502 }),
    ) as unknown as typeof fetch;

    await expect(
      wishesApi.create({
        name: 'Sinta Panjaitan',
        domisili: 'Bandung',
        attendance: 'belum_bisa',
        message: 'Tuhan memberkati acara Natal kita.',
      }),
    ).rejects.toThrow('Gagal mengirim ucapan. Coba periksa kembali isian Anda.');
  });

  it('records a wish reaction via POST /api/wishes/reactions', async () => {
    const updatedWish: WishEntry = {
      ...SAMPLE_WISH,
      aminCount: 1,
      loveCount: 0,
    };

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ wish: updatedWish }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const result = await wishesApi.react(SAMPLE_WISH.id, 'amin');

    expect(mockFetch).toHaveBeenCalledWith('/api/wishes/reactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wishId: SAMPLE_WISH.id, type: 'amin' }),
    });
    expect(result.wish.aminCount).toBe(1);
  });
});
