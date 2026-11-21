import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

export const PANITIA_SESSION_COOKIE_NAME = 'nhkbp_panitia_session';
export const PANITIA_SESSION_TTL_SECONDS = 10 * 60 * 60; // 10 hours

const DEFAULT_COMMITTEE_PIN = 'NHKBP2026';

export interface PanitiaSessionPayload {
  role: 'panitia';
  iat: number;
  exp: number;
  jti: string;
}

const globalForAuth = globalThis as typeof globalThis & {
  __nhkbpDevPanitiaSecret?: string;
};

/**
 * Resolves the HMAC signing secret for committee sessions.
 * Fails closed in production if PANITIA_SESSION_SECRET is missing; uses an
 * ephemeral CSPRNG secret per process in local dev/test environments.
 */
function getSessionSecret(): string {
  const fromEnv = process.env.PANITIA_SESSION_SECRET?.trim();
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'PANITIA_SESSION_SECRET belum dikonfigurasi pada environment production.',
    );
  }

  if (!globalForAuth.__nhkbpDevPanitiaSecret) {
    globalForAuth.__nhkbpDevPanitiaSecret = randomBytes(32).toString('hex');
  }
  return globalForAuth.__nhkbpDevPanitiaSecret;
}

export function getConfiguredCommitteePin(): string {
  const fromEnv = process.env.COMMITTEE_ACCESS_PIN?.trim();
  return fromEnv && fromEnv.length > 0 ? fromEnv : DEFAULT_COMMITTEE_PIN;
}

/**
 * Constant-time string comparison via fixed-length SHA-256 digests so
 * neither character mismatches nor length differences leak timing information.
 */
export function timingSafeStringEqual(a: string, b: string): boolean {
  const digestA = createHash('sha256').update(a, 'utf8').digest();
  const digestB = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(digestA, digestB);
}

/**
 * Verifies a submitted committee PIN against the configured PIN using timing-safe comparison.
 */
export function verifyCommitteePin(submittedPin: string): boolean {
  const normalizedSubmitted = submittedPin.trim().toUpperCase();
  if (!normalizedSubmitted) {
    return false;
  }
  const expected = getConfiguredCommitteePin().trim().toUpperCase();
  return timingSafeStringEqual(normalizedSubmitted, expected);
}

/**
 * Creates an HMAC-SHA256 signed session token for the committee portal.
 */
export function createPanitiaSessionToken(
  nowSeconds: number = Math.floor(Date.now() / 1000),
): string {
  const secret = getSessionSecret();
  const payload: PanitiaSessionPayload = {
    role: 'panitia',
    iat: nowSeconds,
    exp: nowSeconds + PANITIA_SESSION_TTL_SECONDS,
    jti: randomBytes(16).toString('hex'),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  const signatureB64 = createHmac('sha256', secret)
    .update(payloadB64, 'utf8')
    .digest('base64url');

  return `${payloadB64}.${signatureB64}`;
}

/**
 * Validates token structure, HMAC-SHA256 signature (timing-safe), role, and expiration.
 */
export function verifyPanitiaSessionToken(
  token: string | null | undefined,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): PanitiaSessionPayload | null {
  if (!token || typeof token !== 'string') {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }

  const [payloadB64, signatureB64] = parts;
  if (!payloadB64 || !signatureB64) {
    return null;
  }

  let secret: string;
  try {
    secret = getSessionSecret();
  } catch {
    return null;
  }

  const expectedSig = createHmac('sha256', secret)
    .update(payloadB64, 'utf8')
    .digest();

  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(signatureB64, 'base64url');
  } catch {
    return null;
  }

  if (
    providedSig.length !== expectedSig.length ||
    !timingSafeEqual(providedSig, expectedSig)
  ) {
    return null;
  }

  try {
    const rawJson = Buffer.from(payloadB64, 'base64url').toString('utf8');
    const parsed = JSON.parse(rawJson) as Partial<PanitiaSessionPayload>;

    if (
      parsed.role !== 'panitia' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.jti !== 'string' ||
      !Number.isFinite(parsed.exp)
    ) {
      return null;
    }

    if (parsed.exp <= nowSeconds) {
      return null;
    }

    return parsed as PanitiaSessionPayload;
  } catch {
    return null;
  }
}

/**
 * Extracts a named cookie value from an HTTP Cookie header string.
 */
export function parseCookieHeader(
  cookieHeader: string | null,
  cookieName: string,
): string | null {
  if (!cookieHeader) {
    return null;
  }

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }
    const name = pair.slice(0, eqIndex).trim();
    if (name !== cookieName) {
      continue;
    }
    const rawValue = pair.slice(eqIndex + 1).trim();
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }

  return null;
}

/**
 * Reads and verifies the committee session cookie from an incoming Request.
 */
export function getPanitiaSessionFromRequest(
  request: Request,
): PanitiaSessionPayload | null {
  const cookieHeader = request.headers.get('cookie');
  const token = parseCookieHeader(cookieHeader, PANITIA_SESSION_COOKIE_NAME);
  return verifyPanitiaSessionToken(token);
}

/**
 * Sets the signed HttpOnly committee session cookie on a NextResponse.
 */
export function attachPanitiaSessionCookie(
  response: NextResponse,
  token: string,
): void {
  response.cookies.set({
    name: PANITIA_SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: PANITIA_SESSION_TTL_SECONDS,
  });
}

/**
 * Clears the committee session cookie on logout or invalidation.
 */
export function clearPanitiaSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: PANITIA_SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Standard 401 Unauthorized JSON response with `Cache-Control: no-store` for protected /api/panitia/* routes.
 */
export function createPanitiaUnauthorizedResponse(): NextResponse {
  return NextResponse.json(
    {
      error:
        'Akses ditolak. Sesi panitia tidak valid atau telah berakhir, silakan masuk kembali.',
    },
    { status: 401, headers: { 'Cache-Control': 'no-store' } },
  );
}
