// resources/js/lib/api.js
export const API_BASE = '/api';

/**
 * Unified API helper
 * Handles JSON, Bearer tokens, and auto error parsing.
 */
export async function api(path, { method='GET', body, token, headers = {} } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || `HTTP ${res.status}`);
  return json;
}