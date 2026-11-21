export interface PanitiaApiErrorPayload {
  error?: string;
}

export class PanitiaUnauthorizedError extends Error {
  public readonly status = 401;

  public constructor(message: string) {
    super(message);
    this.name = 'PanitiaUnauthorizedError';
  }
}

/**
 * Shared fetch wrapper for authenticated /api/panitia/* JSON endpoints.
 */
export async function requestPanitiaJson<T>(
  url: string,
  init: RequestInit,
  fallbackError: string,
): Promise<T> {
  const response = await fetch(url, init);
  const data = (await response.json().catch(() => ({}))) as T &
    PanitiaApiErrorPayload;

  if (!response.ok) {
    const message = data.error ?? fallbackError;
    if (response.status === 401) {
      throw new PanitiaUnauthorizedError(message);
    }
    throw new Error(message);
  }

  return data;
}
