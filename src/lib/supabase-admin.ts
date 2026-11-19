import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedAdminClient: SupabaseClient | null = null;
let cachedKeyFingerprint: string | null = null;

/**
 * Server-only Supabase admin client authenticated with SUPABASE_SERVICE_ROLE_KEY.
 * Bypasses RLS for protected server routes (/api/panitia/* and server-side mutations).
 * NEVER import this module from a Client Component.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  if (typeof window !== 'undefined') {
    throw new Error(
      'getSupabaseAdminClient() hanya boleh dijalankan di server.',
    );
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  const fingerprint = `${supabaseUrl}::${serviceRoleKey.slice(-8)}`;
  if (!cachedAdminClient || cachedKeyFingerprint !== fingerprint) {
    cachedAdminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedKeyFingerprint = fingerprint;
  }

  return cachedAdminClient;
}
