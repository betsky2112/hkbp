import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  addWish,
  getWishes,
  getWishStats,
  validateWishInput,
} from '@/lib/wishes-store';

describe('wishes-store validation & persistence', () => {
  it('validates and rejects malformed wish payloads', () => {
    expect(validateWishInput(null).ok).toBe(false);
    expect(
      validateWishInput({
        name: 'A',
        domisili: 'Jakarta',
        attendance: 'hadir',
        message: 'Selamat Natal semuanya!',
      }).ok,
    ).toBe(false);

    expect(
      validateWishInput({
        name: 'Budi Sinaga',
        domisili: 'Jakarta',
        attendance: 'unknown',
        message: 'Selamat Natal semuanya!',
      }).ok,
    ).toBe(false);

    const valid = validateWishInput({
      name: '  Sinta <script>Nainggolan</script> ',
      domisili: 'Surabaya',
      attendance: 'hadir',
      message: 'Horas sian Surabaya! Tuhan memberkati panitia.',
    });

    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.name).not.toContain('<');
      expect(valid.data.attendance).toBe('hadir');
    }
  });

  it('persists wishes to disk and calculates attendance statistics', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hkbp-wishes-'));
    const filePath = path.join(tmpDir, 'wishes.json');

    try {
      const seeded = await getWishes(filePath);
      expect(seeded.length).toBeGreaterThanOrEqual(3);

      const added = await addWish(
        {
          name: 'Daniel Hutapea',
          domisili: 'Medan',
          attendance: 'hadir',
          message: 'Selamat Natal Naposobulung HKBP! God bless us all.',
        },
        filePath,
      );

      const reloaded = await getWishes(filePath);
      expect(reloaded[0]?.id).toBe(added.id);

      const stats = getWishStats(reloaded);
      expect(stats.total).toBe(seeded.length + 1);
      expect(stats.hadirCount).toBeGreaterThanOrEqual(2);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
