export interface VerifyPinResponse {
  authorized: boolean;
  error?: string;
}

const VERIFY_PIN_ENDPOINT = '/api/panitia/verify';

/**
 * Typed client API service for verifying the Committee Access PIN against the server.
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
};
