const API_PREFIX = '/api/v1';

/** A non-2xx API response. `status` lets callers react to 401, 409, 429 and so on. */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`API request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(path: `/${string}`, init?: RequestInit): Promise<T> {
  // The browser must set the multipart content type itself, with its boundary.
  const isForm = init?.body instanceof FormData;
  const response = await fetch(`${API_PREFIX}${path}`, {
    ...init,
    credentials: 'include',
    headers: { ...(!isForm && { 'content-type': 'application/json' }), ...init?.headers },
  });
  if (!response.ok) throw new ApiError(response.status);
  return (await response.json()) as T;
}
