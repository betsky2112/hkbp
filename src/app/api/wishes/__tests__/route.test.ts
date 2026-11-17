import { describe, expect, it } from 'vitest';
import { natalConfig } from '@/data/natal-config';
import { GET, POST } from '@/app/api/wishes/route';

describe('natalConfig & /api/wishes route handlers', () => {
  it('provides valid required configuration fields for HKBP invitation', () => {
    expect(natalConfig.endorsement.ketuaBph?.name).toBe('Gabriel Tampubolon');
    expect(natalConfig.endorsement.ketua.name).toBeTruthy();
    expect(natalConfig.endorsement.sekretaris.name).toBeTruthy();
    expect(natalConfig.endorsement.paniroiRemaja?.name).toBeTruthy();
    expect(natalConfig.endorsement.paniroiNaposo?.name).toBeTruthy();
    expect(natalConfig.endorsement.pendeta.name).toBeTruthy();
    expect(natalConfig.donation.accounts.length).toBeGreaterThanOrEqual(1);
    expect(Number.isNaN(Date.parse(natalConfig.event.isoStartDate))).toBe(false);
  });

  it('returns wishes list and stats from GET /api/wishes', async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      wishes: unknown[];
      stats: { total: number };
    };
    expect(Array.isArray(body.wishes)).toBe(true);
    expect(body.stats.total).toBe(body.wishes.length);
  });

  it('rejects invalid JSON or invalid input on POST /api/wishes', async () => {
    const badJsonReq = new Request('http://localhost:3000/api/wishes', {
      method: 'POST',
      body: 'not-json',
    });
    const badJsonRes = await POST(badJsonReq);
    expect(badJsonRes.status).toBe(400);

    const invalidReq = new Request('http://localhost:3000/api/wishes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'X',
        domisili: '',
        attendance: 'hadir',
        message: 'Hi',
      }),
    });
    const invalidRes = await POST(invalidReq);
    expect(invalidRes.status).toBe(400);
  });
});
