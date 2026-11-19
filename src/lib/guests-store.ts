import { promises as fs } from 'node:fs';
import path from 'node:path';
import { sanitizeGuestName } from '@/lib/formatters';
import { getSupabaseAdminClient } from '@/lib/supabase-admin';
import type { InvitedGuestEntry } from '@/types/natal';

const DEFAULT_GUESTS_STORE_PATH = path.join(process.cwd(), 'data', 'guests.json');
const MAX_STORED_GUESTS = 500;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function resolveAdminClient() {
  const admin = getSupabaseAdminClient();
  if (!admin && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.warn(
      '[guests-store] NEXT_PUBLIC_SUPABASE_URL aktif tetapi SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi.',
    );
  }
  return admin;
}

let memoryGuestsCache: InvitedGuestEntry[] | null = null;

interface DbInvitedGuestRow {
  id: string;
  name: string;
  created_at: string;
}

function mapDbRowToGuest(row: DbInvitedGuestRow): InvitedGuestEntry {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
  };
}

function sortNewestFirst(entries: InvitedGuestEntry[]): InvitedGuestEntry[] {
  return [...entries].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

/**
 * Loads the permanent committee invited guest list from Supabase PostgreSQL,
 * falling back to local JSON file or in-memory state.
 */
export async function getInvitedGuests(
  storePath: string = DEFAULT_GUESTS_STORE_PATH,
): Promise<InvitedGuestEntry[]> {
  if (storePath === DEFAULT_GUESTS_STORE_PATH) {
    const supabase = resolveAdminClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('invited_guests')
          .select('id, name, created_at')
          .order('created_at', { ascending: false })
          .limit(MAX_STORED_GUESTS);

        if (!error && Array.isArray(data)) {
          const mapped = data.map((row) =>
            mapDbRowToGuest(row as DbInvitedGuestRow),
          );
          memoryGuestsCache = mapped;
          return mapped;
        }

        if (error) {
          console.warn(
            '[guests-store] Supabase getInvitedGuests error:',
            error.message,
          );
        }
      } catch (err) {
        console.warn('[guests-store] Supabase query failed:', err);
      }
    }

    if (memoryGuestsCache !== null) {
      return sortNewestFirst(memoryGuestsCache);
    }
  }

  try {
    const raw = await fs.readFile(storePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (item): item is InvitedGuestEntry =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as InvitedGuestEntry).id === 'string' &&
          typeof (item as InvitedGuestEntry).name === 'string' &&
          typeof (item as InvitedGuestEntry).createdAt === 'string',
      );
      if (storePath === DEFAULT_GUESTS_STORE_PATH) {
        memoryGuestsCache = valid;
      }
      return sortNewestFirst(valid);
    }
  } catch {
    // Missing or unreadable file starts with empty list.
  }

  if (storePath === DEFAULT_GUESTS_STORE_PATH) {
    memoryGuestsCache = [];
  }
  return [];
}

/**
 * Sanitizes, deduplicates, and persists one or more invited guest names
 * into Supabase PostgreSQL (or local file fallback).
 */
export async function addInvitedGuests(
  rawNames: string[],
  storePath: string = DEFAULT_GUESTS_STORE_PATH,
): Promise<{ guests: InvitedGuestEntry[]; addedCount: number }> {
  const existing = await getInvitedGuests(storePath);
  const seenLower = new Set(existing.map((g) => g.name.toLowerCase()));
  const cleanUniqueNames: string[] = [];

  for (const raw of rawNames) {
    const clean = sanitizeGuestName(raw);
    if (!clean || clean.length < 2) {
      continue;
    }
    const lower = clean.toLowerCase();
    if (seenLower.has(lower)) {
      continue;
    }
    seenLower.add(lower);
    cleanUniqueNames.push(clean);
  }

  if (cleanUniqueNames.length === 0) {
    return { guests: existing, addedCount: 0 };
  }

  if (storePath === DEFAULT_GUESTS_STORE_PATH) {
    const supabase = resolveAdminClient();
    if (supabase) {
      try {
        const rowsToInsert = cleanUniqueNames.map((name) => ({ name }));
        const { data, error } = await supabase
          .from('invited_guests')
          .insert(rowsToInsert)
          .select('id, name, created_at');

        if (!error && Array.isArray(data)) {
          memoryGuestsCache = null;
          const refreshed = await getInvitedGuests(storePath);
          return { guests: refreshed, addedCount: data.length };
        }

        if (error) {
          console.warn(
            '[guests-store] Supabase addInvitedGuests error:',
            error.message,
          );
        }
      } catch (err) {
        console.warn('[guests-store] Supabase insert failed:', err);
      }
    }
  }

  const nowMs = Date.now();
  const newEntries: InvitedGuestEntry[] = cleanUniqueNames.map((name, idx) => ({
    id: `guest-${nowMs}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    createdAt: new Date(nowMs + idx).toISOString(),
  }));

  const updated = sortNewestFirst([...newEntries, ...existing]).slice(
    0,
    MAX_STORED_GUESTS,
  );

  if (storePath === DEFAULT_GUESTS_STORE_PATH) {
    memoryGuestsCache = updated;
  }

  try {
    await fs.mkdir(path.dirname(storePath), { recursive: true });
    await fs.writeFile(storePath, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[guests-store] File persistence skipped:', err);
  }

  return { guests: updated, addedCount: newEntries.length };
}

/**
 * Deletes an invited guest by ID from Supabase PostgreSQL (or local file fallback).
 */
export async function deleteInvitedGuest(
  guestId: string,
  storePath: string = DEFAULT_GUESTS_STORE_PATH,
): Promise<InvitedGuestEntry[]> {
  const cleanId = guestId.trim();
  if (!cleanId) {
    return getInvitedGuests(storePath);
  }

  if (storePath === DEFAULT_GUESTS_STORE_PATH) {
    const supabase = resolveAdminClient();
    if (supabase) {
      if (!UUID_REGEX.test(cleanId)) {
        return getInvitedGuests(storePath);
      }
      try {
        const { error } = await supabase
          .from('invited_guests')
          .delete()
          .eq('id', cleanId);

        if (!error) {
          memoryGuestsCache = null;
          return getInvitedGuests(storePath);
        }

        console.warn(
          '[guests-store] Supabase deleteInvitedGuest error:',
          error.message,
        );
      } catch (err) {
        console.warn('[guests-store] Supabase delete failed:', err);
      }
    }
  }

  const existing = await getInvitedGuests(storePath);
  const updated = existing.filter((g) => g.id !== cleanId);

  if (storePath === DEFAULT_GUESTS_STORE_PATH) {
    memoryGuestsCache = updated;
  }

  try {
    await fs.mkdir(path.dirname(storePath), { recursive: true });
    await fs.writeFile(storePath, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[guests-store] File persistence skipped on delete:', err);
  }

  return updated;
}
