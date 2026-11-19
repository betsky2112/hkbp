import { promises as fs } from 'node:fs';
import path from 'node:path';
import { natalConfig } from '@/data/natal-config';
import type { AttendanceStatus, WishEntry } from '@/types/natal';
import { getSupabaseClient } from '@/lib/supabase';

export interface ValidatedWishInput {
  name: string;
  domisili: string;
  attendance: AttendanceStatus;
  message: string;
}

export type WishValidationResult =
  | { ok: true; data: ValidatedWishInput }
  | { ok: false; error: string };

export interface WishStats {
  total: number;
  hadirCount: number;
  belumBisaCount: number;
}

interface DbWishRow {
  id: string;
  name: string;
  domisili: string;
  attendance: string;
  message: string;
  created_at: string;
}

function mapDbRowToWish(row: DbWishRow): WishEntry {
  return {
    id: row.id,
    name: row.name,
    domisili: row.domisili,
    attendance: row.attendance === 'hadir' ? 'hadir' : 'belum_bisa',
    message: row.message,
    createdAt: row.created_at,
  };
}

const DEFAULT_STORE_PATH = path.join(process.cwd(), 'data', 'wishes.json');
const MAX_STORED_WISHES = 200;

let memoryCache: WishEntry[] | null = null;

function sanitizeText(raw: unknown): string {
  if (typeof raw !== 'string') {
    return '';
  }
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Validates and sanitizes incoming RSVP & wish payload from the client form.
 */
export function validateWishInput(payload: unknown): WishValidationResult {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'Format data tidak valid.' };
  }

  const record = payload as Record<string, unknown>;
  const name = sanitizeText(record.name);
  const domisili = sanitizeText(record.domisili);
  const message = sanitizeText(record.message);
  const attendance = record.attendance;

  if (name.length < 2 || name.length > 60) {
    return {
      ok: false,
      error: 'Nama wajib diisi (minimal 2 dan maksimal 60 karakter).',
    };
  }

  if (domisili.length < 2 || domisili.length > 50) {
    return {
      ok: false,
      error: 'Kota perantauan / domisili wajib diisi (2–50 karakter).',
    };
  }

  if (attendance !== 'hadir' && attendance !== 'belum_bisa') {
    return {
      ok: false,
      error: 'Pilih status kehadiran (Hadir atau Belum Bisa Hadir).',
    };
  }

  if (message.length < 5 || message.length > 350) {
    return {
      ok: false,
      error: 'Ucapan & doa wajib diisi (minimal 5 dan maksimal 350 karakter).',
    };
  }

  return {
    ok: true,
    data: { name, domisili, attendance, message },
  };
}

function sortNewestFirst(entries: WishEntry[]): WishEntry[] {
  return [...entries].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

/**
 * Loads wishes from Supabase PostgreSQL when configured, falling back cleanly
 * to local JSON file or seeded in-memory state.
 */
export async function getWishes(
  storePath: string = DEFAULT_STORE_PATH,
): Promise<WishEntry[]> {
  if (storePath === DEFAULT_STORE_PATH) {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('wishes')
          .select('id, name, domisili, attendance, message, created_at')
          .order('created_at', { ascending: false })
          .limit(MAX_STORED_WISHES);

        if (!error && Array.isArray(data)) {
          const mapped = data.map((item) => mapDbRowToWish(item as DbWishRow));
          memoryCache = mapped;
          return mapped;
        }

        if (error) {
          console.warn('[wishes-store] Supabase getWishes error:', error.message);
        }
      } catch (err) {
        console.warn('[wishes-store] Supabase query failed:', err);
      }
    }

    if (memoryCache !== null) {
      return sortNewestFirst(memoryCache);
    }
  }

  try {
    const raw = await fs.readFile(storePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (item): item is WishEntry =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as WishEntry).id === 'string' &&
          typeof (item as WishEntry).name === 'string' &&
          typeof (item as WishEntry).message === 'string',
      );
      if (storePath === DEFAULT_STORE_PATH) {
        memoryCache = valid;
      }
      return sortNewestFirst(valid);
    }
  } catch {
    // Missing or unreadable file falls back to initial seeded wishes.
  }

  const seeded = sortNewestFirst(natalConfig.initialWishes);
  if (storePath === DEFAULT_STORE_PATH) {
    memoryCache = seeded;
  }
  return seeded;
}

/**
 * Appends a validated wish entry and persists it to Supabase PostgreSQL or local file.
 */
export async function addWish(
  input: ValidatedWishInput,
  storePath: string = DEFAULT_STORE_PATH,
): Promise<WishEntry> {
  if (storePath === DEFAULT_STORE_PATH) {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('wishes')
          .insert({
            name: input.name,
            domisili: input.domisili,
            attendance: input.attendance,
            message: input.message,
          })
          .select('id, name, domisili, attendance, message, created_at')
          .single();

        if (!error && data) {
          const newEntry = mapDbRowToWish(data as DbWishRow);
          memoryCache = null;
          return newEntry;
        }

        if (error) {
          console.warn('[wishes-store] Supabase addWish error:', error.message);
        }
      } catch (err) {
        console.warn('[wishes-store] Supabase insert failed:', err);
      }
    }
  }

  const existing = await getWishes(storePath);
  const newEntry: WishEntry = {
    id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name,
    domisili: input.domisili,
    attendance: input.attendance,
    message: input.message,
    createdAt: new Date().toISOString(),
  };

  const updated = sortNewestFirst([newEntry, ...existing]).slice(
    0,
    MAX_STORED_WISHES,
  );

  if (storePath === DEFAULT_STORE_PATH) {
    memoryCache = updated;
  }

  try {
    await fs.mkdir(path.dirname(storePath), { recursive: true });
    await fs.writeFile(storePath, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (err) {
    // Serverless platforms like Vercel mount the deployment directory read-only; keep in-memory state intact.
    console.warn('[wishes-store] File persistence skipped:', err);
  }

  return newEntry;
}

/**
 * Summarizes total wishes and attendance confirmations.
 */
export function getWishStats(entries: WishEntry[]): WishStats {
  let hadirCount = 0;
  let belumBisaCount = 0;

  for (const entry of entries) {
    if (entry.attendance === 'hadir') {
      hadirCount += 1;
    } else if (entry.attendance === 'belum_bisa') {
      belumBisaCount += 1;
    }
  }

  return {
    total: entries.length,
    hadirCount,
    belumBisaCount,
  };
}
