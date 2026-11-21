import { randomBytes, randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { natalConfig } from '@/data/natal-config';
import { parseNominalInput, sanitizeGuestName } from '@/lib/formatters';
import { getSupabaseAdminClient } from '@/lib/supabase-admin';
import type {
  DonationConfirmationEntry,
  DonationSummaryStats,
  DonationVerificationStatus,
} from '@/types/natal';

export const TRANSFER_PROOFS_BUCKET = 'transfer-proofs';
export const MAX_PROOF_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const MIN_DONATION_AMOUNT = 1000;
const MAX_DONATION_AMOUNT = 1_000_000_000;
const MAX_STORED_DONATIONS = 500;
const SIGNED_URL_TTL_SECONDS = 300;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const DEFAULT_LOCAL_BASE_DIR = path.join(os.tmpdir(), 'nhkbp-local-donations');
const DEFAULT_DONATIONS_STORE_PATH = path.join(
  DEFAULT_LOCAL_BASE_DIR,
  'donations.json',
);
const DEFAULT_LOCAL_PROOFS_DIR = path.join(DEFAULT_LOCAL_BASE_DIR, 'proofs');

export interface DetectedImageMeta {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  extension: 'jpg' | 'png' | 'webp';
}

export interface ValidatedDonationInput {
  donorName: string;
  amount: number;
  bankId: string;
  bankName: string;
  note: string;
}

export type DonationValidationResult =
  | { ok: true; data: ValidatedDonationInput }
  | { ok: false; error: string };

export type ProofValidationResult =
  | { ok: true; meta: DetectedImageMeta }
  | { ok: false; error: string };

interface DbDonationRow {
  id: string;
  confirmation_code: string;
  donor_name: string;
  amount: number | string;
  bank_id: string;
  bank_name: string;
  note: string | null;
  proof_path: string;
  status: string;
  created_at: string;
}

export interface DonationStoreOptions {
  storePath?: string;
  proofDir?: string;
}

let memoryDonationsCache: DonationConfirmationEntry[] | null = null;

function resolveAdminClient() {
  const admin = getSupabaseAdminClient();
  if (!admin && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.warn(
      '[donations-store] NEXT_PUBLIC_SUPABASE_URL aktif tetapi SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi.',
    );
  }
  return admin;
}

function assertProductionSupabaseConfigured(storePath: string): void {
  if (
    storePath === DEFAULT_DONATIONS_STORE_PATH &&
    process.env.NODE_ENV === 'production' &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) &&
    !getSupabaseAdminClient()
  ) {
    throw new Error(
      'Konfigurasi server penyimpanan (SUPABASE_SERVICE_ROLE_KEY) belum tersedia.',
    );
  }
}

function sanitizeNote(raw: unknown): string {
  if (typeof raw !== 'string') {
    return '';
  }
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
}

function normalizeStatus(raw: string): DonationVerificationStatus {
  if (raw === 'verified' || raw === 'rejected') {
    return raw;
  }
  return 'pending';
}

function mapDbRowToDonation(row: DbDonationRow): DonationConfirmationEntry {
  const numericAmount =
    typeof row.amount === 'number'
      ? row.amount
      : Number.parseInt(String(row.amount), 10);

  return {
    id: row.id,
    confirmationCode: row.confirmation_code,
    donorName: row.donor_name,
    amount: Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 0,
    bankId: row.bank_id,
    bankName: row.bank_name,
    note: row.note ?? '',
    proofPath: row.proof_path,
    status: normalizeStatus(row.status),
    createdAt: row.created_at,
  };
}

function sortNewestFirst(
  entries: DonationConfirmationEntry[],
): DonationConfirmationEntry[] {
  return [...entries].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

/**
 * Inspects file magic bytes to verify genuine JPEG, PNG, or WEBP image payloads
 * rather than trusting client-supplied MIME types or file extensions.
 */
export function detectImageType(bytes: Uint8Array): DetectedImageMeta | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { mimeType: 'image/jpeg', extension: 'jpg' };
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mimeType: 'image/png', extension: 'png' };
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mimeType: 'image/webp', extension: 'webp' };
  }

  return null;
}

/**
 * Validates size and magic bytes of an uploaded transfer proof image.
 */
export function validateDonationProofFile(
  bytes: Uint8Array,
): ProofValidationResult {
  if (bytes.byteLength === 0) {
    return {
      ok: false,
      error: 'File bukti transfer kosong atau tidak terbaca.',
    };
  }

  if (bytes.byteLength > MAX_PROOF_FILE_BYTES) {
    return {
      ok: false,
      error: 'Ukuran foto bukti transfer maksimal 5 MB.',
    };
  }

  const detected = detectImageType(bytes);
  if (!detected) {
    return {
      ok: false,
      error: 'Format bukti transfer harus berupa gambar JPG, PNG, atau WEBP.',
    };
  }

  return { ok: true, meta: detected };
}

/**
 * Validates and resolves donor confirmation metadata against configured bank accounts.
 */
export function validateDonationInput(raw: {
  donorName?: unknown;
  amount?: unknown;
  bankId?: unknown;
  note?: unknown;
}): DonationValidationResult {
  const donorName = sanitizeGuestName(
    typeof raw.donorName === 'string' ? raw.donorName : null,
  );
  if (!donorName || donorName.length < 2) {
    return {
      ok: false,
      error: 'Nama pengirim wajib diisi (minimal 2 karakter).',
    };
  }

  const parsedAmount =
    typeof raw.amount === 'number'
      ? Math.round(raw.amount)
      : typeof raw.amount === 'string'
        ? parseNominalInput(raw.amount)
        : null;

  if (
    !parsedAmount ||
    parsedAmount < MIN_DONATION_AMOUNT ||
    parsedAmount > MAX_DONATION_AMOUNT
  ) {
    return {
      ok: false,
      error: 'Nominal transfer wajib valid (minimal Rp 1.000).',
    };
  }

  const rawBankId = typeof raw.bankId === 'string' ? raw.bankId.trim() : '';
  const matchedAccount = natalConfig.donation.accounts.find(
    (acc) => acc.id === rawBankId,
  );

  let resolvedBankId = '';
  let resolvedBankName = '';

  if (matchedAccount) {
    resolvedBankId = matchedAccount.id;
    resolvedBankName = matchedAccount.bankName;
  } else if (rawBankId === 'qris' && natalConfig.donation.qris.enabled) {
    resolvedBankId = 'qris';
    resolvedBankName = 'QRIS';
  } else {
    return {
      ok: false,
      error: 'Pilih rekening tujuan yang valid.',
    };
  }

  const note = sanitizeNote(raw.note);

  return {
    ok: true,
    data: {
      donorName,
      amount: parsedAmount,
      bankId: resolvedBankId,
      bankName: resolvedBankName,
      note,
    },
  };
}

function generateConfirmationCode(): string {
  return `NTL-${randomBytes(3).toString('hex').toUpperCase()}`;
}

function buildLocalProofUrl(donationId: string): string {
  return `/api/panitia/donations/proof?id=${encodeURIComponent(donationId)}`;
}

async function readLocalDonationsFile(
  storePath: string,
): Promise<DonationConfirmationEntry[]> {
  try {
    const raw = await fs.readFile(storePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (item): item is DonationConfirmationEntry =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as DonationConfirmationEntry).id === 'string' &&
          typeof (item as DonationConfirmationEntry).confirmationCode === 'string' &&
          typeof (item as DonationConfirmationEntry).donorName === 'string' &&
          typeof (item as DonationConfirmationEntry).proofPath === 'string',
      );
      return sortNewestFirst(valid);
    }
  } catch {
    // Missing or unreadable file returns empty list.
  }
  return [];
}

async function writeLocalDonationsFile(
  storePath: string,
  entries: DonationConfirmationEntry[],
): Promise<void> {
  await fs.mkdir(path.dirname(storePath), { recursive: true });
  await fs.writeFile(storePath, JSON.stringify(entries, null, 2), 'utf-8');
}

function resolveSafeLocalProofPath(proofDir: string, relativePath: string): string | null {
  const safeName = path.basename(relativePath);
  if (!safeName || safeName !== relativePath) {
    return null;
  }
  const resolvedDir = path.resolve(proofDir);
  const resolvedTarget = path.resolve(resolvedDir, safeName);
  if (!resolvedTarget.startsWith(`${resolvedDir}${path.sep}`)) {
    return null;
  }
  return resolvedTarget;
}

/**
 * Uploads a validated transfer proof image and persists the confirmation record.
 */
export async function createDonationConfirmation(
  input: ValidatedDonationInput,
  proofBytes: Uint8Array,
  proofMeta: DetectedImageMeta,
  options: DonationStoreOptions = {},
): Promise<DonationConfirmationEntry> {
  const storePath = options.storePath ?? DEFAULT_DONATIONS_STORE_PATH;
  const proofDir = options.proofDir ?? DEFAULT_LOCAL_PROOFS_DIR;

  assertProductionSupabaseConfigured(storePath);

  const confirmationCode = generateConfirmationCode();
  const id = randomUUID();

  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    const supabase = resolveAdminClient();
    if (supabase) {
      const now = new Date();
      const monthPrefix = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
      const objectPath = `${monthPrefix}/${id}.${proofMeta.extension}`;

      let { error: uploadError } = await supabase.storage
        .from(TRANSFER_PROOFS_BUCKET)
        .upload(objectPath, proofBytes, {
          contentType: proofMeta.mimeType,
          upsert: false,
        });

      // Automatically provision the private bucket if SQL migration wasn't run yet for Storage.
      if (
        uploadError &&
        /not found|does not exist/i.test(uploadError.message)
      ) {
        await supabase.storage
          .createBucket(TRANSFER_PROOFS_BUCKET, {
            public: false,
            fileSizeLimit: MAX_PROOF_FILE_BYTES,
            allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
          })
          .catch(() => undefined);

        const retry = await supabase.storage
          .from(TRANSFER_PROOFS_BUCKET)
          .upload(objectPath, proofBytes, {
            contentType: proofMeta.mimeType,
            upsert: false,
          });
        uploadError = retry.error;
      }

      if (uploadError) {
        console.error(
          '[donations-store] Supabase storage upload error:',
          uploadError.message,
        );
        throw new Error(
          'Gagal mengunggah foto bukti transfer ke penyimpanan server.',
        );
      }

      const { data, error: insertError } = await supabase
        .from('donation_confirmations')
        .insert({
          id,
          confirmation_code: confirmationCode,
          donor_name: input.donorName,
          amount: input.amount,
          bank_id: input.bankId,
          bank_name: input.bankName,
          note: input.note,
          proof_path: objectPath,
          status: 'pending',
        })
        .select(
          'id, confirmation_code, donor_name, amount, bank_id, bank_name, note, proof_path, status, created_at',
        )
        .single();

      if (insertError || !data) {
        console.error(
          '[donations-store] Supabase insert error:',
          insertError?.message,
        );
        await supabase.storage
          .from(TRANSFER_PROOFS_BUCKET)
          .remove([objectPath])
          .catch(() => undefined);
        throw new Error(
          'Gagal menyimpan data konfirmasi sumbangan ke database.',
        );
      }

      memoryDonationsCache = null;
      return mapDbRowToDonation(data as DbDonationRow);
    }
  }

  const localFileName = `${id}.${proofMeta.extension}`;
  await fs.mkdir(proofDir, { recursive: true });
  const targetFilePath = resolveSafeLocalProofPath(proofDir, localFileName);
  if (!targetFilePath) {
    throw new Error('Jalur file bukti transfer tidak valid.');
  }
  await fs.writeFile(targetFilePath, proofBytes);

  const entry: DonationConfirmationEntry = {
    id,
    confirmationCode,
    donorName: input.donorName,
    amount: input.amount,
    bankId: input.bankId,
    bankName: input.bankName,
    note: input.note,
    proofPath: localFileName,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const existing =
    storePath === DEFAULT_DONATIONS_STORE_PATH && memoryDonationsCache !== null
      ? memoryDonationsCache
      : await readLocalDonationsFile(storePath);

  const updated = sortNewestFirst([entry, ...existing]).slice(
    0,
    MAX_STORED_DONATIONS,
  );

  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    memoryDonationsCache = updated;
  }

  await writeLocalDonationsFile(storePath, updated);
  return entry;
}

/**
 * Lists donation confirmations for the protected Committee Portal, including
 * short-lived signed URLs for viewing transfer receipts securely.
 */
export async function listDonationConfirmations(
  options: DonationStoreOptions = {},
): Promise<DonationConfirmationEntry[]> {
  const storePath = options.storePath ?? DEFAULT_DONATIONS_STORE_PATH;

  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    const supabase = resolveAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('donation_confirmations')
        .select(
          'id, confirmation_code, donor_name, amount, bank_id, bank_name, note, proof_path, status, created_at',
        )
        .order('created_at', { ascending: false })
        .limit(MAX_STORED_DONATIONS);

      if (error) {
        console.error(
          '[donations-store] Supabase listDonationConfirmations error:',
          error.message,
        );
        throw new Error('Gagal memuat daftar konfirmasi sumbangan.');
      }

      const rows = (data ?? []).map((row) =>
        mapDbRowToDonation(row as DbDonationRow),
      );

      if (rows.length > 0) {
        const paths = rows.map((row) => row.proofPath);
        const { data: signedData, error: signedError } = await supabase.storage
          .from(TRANSFER_PROOFS_BUCKET)
          .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);

        if (!signedError && Array.isArray(signedData)) {
          const signedByPath = new Map<string, string>();
          for (const item of signedData) {
            if (item.path && item.signedUrl) {
              signedByPath.set(item.path, item.signedUrl);
            }
          }
          return rows.map((row) => ({
            ...row,
            proofSignedUrl:
              signedByPath.get(row.proofPath) ?? buildLocalProofUrl(row.id),
          }));
        }
      }

      return rows.map((row) => ({
        ...row,
        proofSignedUrl: buildLocalProofUrl(row.id),
      }));
    }

    if (memoryDonationsCache !== null) {
      return sortNewestFirst(memoryDonationsCache).map((item) => ({
        ...item,
        proofSignedUrl: buildLocalProofUrl(item.id),
      }));
    }
  }

  const loaded = await readLocalDonationsFile(storePath);
  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    memoryDonationsCache = loaded;
  }
  return loaded.map((item) => ({
    ...item,
    proofSignedUrl: buildLocalProofUrl(item.id),
  }));
}

/**
 * Updates the verification status of a donation confirmation.
 */
export async function updateDonationStatus(
  donationId: string,
  status: DonationVerificationStatus,
  options: DonationStoreOptions = {},
): Promise<DonationConfirmationEntry[]> {
  const cleanId = donationId.trim();
  const storePath = options.storePath ?? DEFAULT_DONATIONS_STORE_PATH;

  if (!cleanId) {
    return listDonationConfirmations(options);
  }

  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    const supabase = resolveAdminClient();
    if (supabase) {
      if (!UUID_REGEX.test(cleanId)) {
        return listDonationConfirmations(options);
      }

      const { error } = await supabase
        .from('donation_confirmations')
        .update({ status })
        .eq('id', cleanId);

      if (error) {
        console.error(
          '[donations-store] Supabase updateDonationStatus error:',
          error.message,
        );
        throw new Error('Gagal memperbarui status verifikasi sumbangan.');
      }

      return listDonationConfirmations(options);
    }
  }

  const existing =
    storePath === DEFAULT_DONATIONS_STORE_PATH && memoryDonationsCache !== null
      ? memoryDonationsCache
      : await readLocalDonationsFile(storePath);

  const updated = existing.map((item) =>
    item.id === cleanId ? { ...item, status } : item,
  );

  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    memoryDonationsCache = updated;
  }

  await writeLocalDonationsFile(storePath, updated);
  return updated.map((item) => ({
    ...item,
    proofSignedUrl: buildLocalProofUrl(item.id),
  }));
}

/**
 * Deletes a donation confirmation record and its stored proof image.
 */
export async function deleteDonationConfirmation(
  donationId: string,
  options: DonationStoreOptions = {},
): Promise<DonationConfirmationEntry[]> {
  const cleanId = donationId.trim();
  const storePath = options.storePath ?? DEFAULT_DONATIONS_STORE_PATH;
  const proofDir = options.proofDir ?? DEFAULT_LOCAL_PROOFS_DIR;

  if (!cleanId) {
    return listDonationConfirmations(options);
  }

  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    const supabase = resolveAdminClient();
    if (supabase) {
      if (!UUID_REGEX.test(cleanId)) {
        return listDonationConfirmations(options);
      }

      const { data: existingRow } = await supabase
        .from('donation_confirmations')
        .select('proof_path')
        .eq('id', cleanId)
        .maybeSingle();

      const { error: deleteError } = await supabase
        .from('donation_confirmations')
        .delete()
        .eq('id', cleanId);

      if (deleteError) {
        console.error(
          '[donations-store] Supabase deleteDonationConfirmation error:',
          deleteError.message,
        );
        throw new Error('Gagal menghapus catatan konfirmasi sumbangan.');
      }

      const proofPath =
        existingRow && typeof existingRow.proof_path === 'string'
          ? existingRow.proof_path
          : null;
      if (proofPath) {
        await supabase.storage
          .from(TRANSFER_PROOFS_BUCKET)
          .remove([proofPath])
          .catch(() => undefined);
      }

      return listDonationConfirmations(options);
    }
  }

  const existing =
    storePath === DEFAULT_DONATIONS_STORE_PATH && memoryDonationsCache !== null
      ? memoryDonationsCache
      : await readLocalDonationsFile(storePath);

  const target = existing.find((item) => item.id === cleanId);
  const updated = existing.filter((item) => item.id !== cleanId);

  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    memoryDonationsCache = updated;
  }

  await writeLocalDonationsFile(storePath, updated);

  if (target) {
    const filePath = resolveSafeLocalProofPath(proofDir, target.proofPath);
    if (filePath) {
      await fs.unlink(filePath).catch(() => undefined);
    }
  }

  return updated.map((item) => ({
    ...item,
    proofSignedUrl: buildLocalProofUrl(item.id),
  }));
}

/**
 * Reads a stored proof image payload for the authenticated committee proxy endpoint.
 */
export async function readDonationProofBytes(
  donationId: string,
  options: DonationStoreOptions = {},
): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
  const cleanId = donationId.trim();
  const storePath = options.storePath ?? DEFAULT_DONATIONS_STORE_PATH;
  const proofDir = options.proofDir ?? DEFAULT_LOCAL_PROOFS_DIR;

  if (!cleanId) {
    return null;
  }

  if (storePath === DEFAULT_DONATIONS_STORE_PATH) {
    const supabase = resolveAdminClient();
    if (supabase) {
      if (!UUID_REGEX.test(cleanId)) {
        return null;
      }

      const { data: row, error } = await supabase
        .from('donation_confirmations')
        .select('proof_path')
        .eq('id', cleanId)
        .maybeSingle();

      if (error || !row || typeof row.proof_path !== 'string') {
        return null;
      }

      const { data: fileBlob, error: downloadError } = await supabase.storage
        .from(TRANSFER_PROOFS_BUCKET)
        .download(row.proof_path);

      if (downloadError || !fileBlob) {
        return null;
      }

      const bytes = new Uint8Array(await fileBlob.arrayBuffer());
      const detected = detectImageType(bytes);
      if (!detected) {
        return null;
      }

      return { bytes, mimeType: detected.mimeType };
    }
  }

  const existing =
    storePath === DEFAULT_DONATIONS_STORE_PATH && memoryDonationsCache !== null
      ? memoryDonationsCache
      : await readLocalDonationsFile(storePath);

  const entry = existing.find((item) => item.id === cleanId);
  if (!entry) {
    return null;
  }

  const filePath = resolveSafeLocalProofPath(proofDir, entry.proofPath);
  if (!filePath) {
    return null;
  }

  try {
    const buffer = await fs.readFile(filePath);
    const bytes = new Uint8Array(buffer);
    const detected = detectImageType(bytes);
    if (!detected) {
      return null;
    }
    return { bytes, mimeType: detected.mimeType };
  } catch {
    return null;
  }
}

/**
 * Summarizes counts and Rupiah totals across donation verification statuses.
 */
export function getDonationStats(
  entries: DonationConfirmationEntry[],
): DonationSummaryStats {
  let pendingCount = 0;
  let verifiedCount = 0;
  let rejectedCount = 0;
  let verifiedAmount = 0;
  let pendingAmount = 0;

  for (const entry of entries) {
    const safeAmount = Math.max(0, Math.round(entry.amount));
    if (entry.status === 'verified') {
      verifiedCount += 1;
      verifiedAmount += safeAmount;
    } else if (entry.status === 'rejected') {
      rejectedCount += 1;
    } else {
      pendingCount += 1;
      pendingAmount += safeAmount;
    }
  }

  return {
    totalCount: entries.length,
    pendingCount,
    verifiedCount,
    rejectedCount,
    verifiedAmount,
    pendingAmount,
  };
}
