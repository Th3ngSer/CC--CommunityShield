const API_PREFIX = '/api/v1';

export async function apiRequest<T>(path: `/${string}`, init?: RequestInit): Promise<T> {
  // The browser must set the multipart content type itself, with its boundary.
  const isForm = init?.body instanceof FormData;
  const response = await fetch(`${API_PREFIX}${path}`, {
    ...init,
    credentials: 'include',
    headers: { ...(!isForm && { 'content-type': 'application/json' }), ...init?.headers },
  });
  if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
  return (await response.json()) as T;
}
