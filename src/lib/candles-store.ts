import { promises as fs } from 'node:fs';
import path from 'node:path';
import { getSupabaseClient } from '@/lib/supabase';
import { getSupabaseAdminClient } from '@/lib/supabase-admin';

const DEFAULT_CANDLES_STORE_PATH = path.join(process.cwd(), 'data', 'candles.json');

let memoryCandleCount: number | null = null;

interface CandleStoreFile {
  count: number;
}

/**
 * Loads the total number of lit virtual Christmas candles from Supabase PostgreSQL,
 * falling back to local JSON file or in-memory state (starting at 0).
 */
export async function getCandleCount(
  storePath: string = DEFAULT_CANDLES_STORE_PATH,
): Promise<number> {
  if (storePath === DEFAULT_CANDLES_STORE_PATH) {
    const supabase = getSupabaseAdminClient() ?? getSupabaseClient();
    if (supabase) {
      try {
        const { count, error } = await supabase
          .from('candles')
          .select('*', { count: 'exact', head: true });

        if (!error && typeof count === 'number' && count >= 0) {
          memoryCandleCount = count;
          return count;
        }

        if (error) {
          console.warn('[candles-store] Supabase getCandleCount error:', error.message);
        }
      } catch (err) {
        console.warn('[candles-store] Supabase getCandleCount failed:', err);
      }
    }

    if (memoryCandleCount !== null) {
      return memoryCandleCount;
    }
  }

  try {
    const raw = await fs.readFile(storePath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CandleStoreFile>;
    if (typeof parsed.count === 'number' && parsed.count >= 0) {
      const safeCount = Math.floor(parsed.count);
      if (storePath === DEFAULT_CANDLES_STORE_PATH) {
        memoryCandleCount = safeCount;
      }
      return safeCount;
    }
  } catch {
    // Missing or unreadable file starts cleanly at 0.
  }

  if (storePath === DEFAULT_CANDLES_STORE_PATH) {
    memoryCandleCount = 0;
  }
  return 0;
}

/**
 * Records a new lit virtual Christmas candle in Supabase PostgreSQL (or local fallback)
 * and returns the updated total count.
 */
export async function incrementCandleCount(
  storePath: string = DEFAULT_CANDLES_STORE_PATH,
): Promise<number> {
  if (storePath === DEFAULT_CANDLES_STORE_PATH) {
    const supabase = getSupabaseAdminClient() ?? getSupabaseClient();
    if (supabase) {
      try {
        const { error: insertError } = await supabase
          .from('candles')
          .insert({});

        if (!insertError) {
          const { count, error: countError } = await supabase
            .from('candles')
            .select('*', { count: 'exact', head: true });

          if (!countError && typeof count === 'number' && count >= 0) {
            memoryCandleCount = count;
            return count;
          }
        } else {
          console.warn('[candles-store] Supabase insert candle error:', insertError.message);
        }
      } catch (err) {
        console.warn('[candles-store] Supabase incrementCandleCount failed:', err);
      }
    }
  }

  const current = await getCandleCount(storePath);
  const nextCount = current + 1;

  if (storePath === DEFAULT_CANDLES_STORE_PATH) {
    memoryCandleCount = nextCount;
  }

  try {
    await fs.mkdir(path.dirname(storePath), { recursive: true });
    await fs.writeFile(
      storePath,
      JSON.stringify({ count: nextCount }, null, 2),
      'utf-8',
    );
  } catch (err) {
    console.warn('[candles-store] File persistence skipped:', err);
  }

  return nextCount;
}
