const rawEnvUrl = ((import.meta as any).env?.VITE_API_URL || '').trim().replace(/\/+$/, '');

export const API_BASE_URL: string =
  rawEnvUrl ||
  (typeof window !== 'undefined' && window.location.port === '5173'
    ? 'http://localhost:3000'
    : '');

export function resolveApiUrl(url: string): string {
  if (!API_BASE_URL) return url;
  if (url.startsWith('/api/') || url === '/api' || url.startsWith('/uploads/')) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

let fetchPatched = false;
export function installApiFetchInterceptor(): void {
  if (fetchPatched || typeof window === 'undefined' || !API_BASE_URL) return;
  fetchPatched = true;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    if (typeof input === 'string') {
      return originalFetch(resolveApiUrl(input), init);
    }
    if (input instanceof Request) {
      const resolved = resolveApiUrl(input.url);
      if (resolved !== input.url) {
        return originalFetch(new Request(resolved, input), init);
      }
    }
    return originalFetch(input, init);
  };
}
