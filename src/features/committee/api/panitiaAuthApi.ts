export interface VerifyPinResponse {
  authorized: boolean;
  error?: string;
}

const VERIFY_PIN_ENDPOINT = '/api/panitia/verify';

/**
 * Typed client API service for verifying, checking, and clearing
 * the server-side HttpOnly Committee session cookie.
 */
export const panitiaAuthApi = {
  async verifyPin(pin: string): Promise<VerifyPinResponse> {
    const response = await fetch(VERIFY_PIN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });

    const data = (await response.json().catch(() => ({}))) as VerifyPinResponse;

    if (!response.ok || !data.authorized) {
      throw new Error(
        data.error ?? 'Kode akses panitia tidak sesuai. Silakan coba lagi.',
      );
    }

    return { authorized: true };
  },

  async checkSession(): Promise<boolean> {
    try {
      const response = await fetch(VERIFY_PIN_ENDPOINT, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!response.ok) {
        return false;
      }
      const data = (await response.json().catch(() => ({}))) as VerifyPinResponse;
      return Boolean(data.authorized);
    } catch {
      return false;
    }
  },

  async logout(): Promise<void> {
    await fetch(VERIFY_PIN_ENDPOINT, {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    });
  },
};
