import { afterEach, describe, expect, it } from 'vitest';
import { POST } from '../route';

describe('POST /api/panitia/verify', () => {
  const originalPin = process.env.COMMITTEE_ACCESS_PIN;

  afterEach(() => {
    if (originalPin === undefined) {
      delete process.env.COMMITTEE_ACCESS_PIN;
    } else {
      process.env.COMMITTEE_ACCESS_PIN = originalPin;
    }
  });

  it('returns 200 authorized when submitted PIN matches default NHKBP2026 (case-insensitive)', async () => {
    delete process.env.COMMITTEE_ACCESS_PIN;

    const req = new Request('http://localhost:3000/api/panitia/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: 'nhkbp2026' }),
    });

    const res = await POST(req);
    const body = (await res.json()) as { authorized: boolean };

    expect(res.status).toBe(200);
    expect(body.authorized).toBe(true);
  });

  it('returns 401 when submitted PIN is incorrect', async () => {
    process.env.COMMITTEE_ACCESS_PIN = 'RAHASIA123';

    const req = new Request('http://localhost:3000/api/panitia/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: 'SALAH999' }),
    });

    const res = await POST(req);
    const body = (await res.json()) as { authorized: boolean; error?: string };

    expect(res.status).toBe(401);
    expect(body.authorized).toBe(false);
    expect(body.error).toContain('Kode akses panitia tidak sesuai');
  });

  it('returns 400 when PIN is empty', async () => {
    const req = new Request('http://localhost:3000/api/panitia/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: '   ' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
