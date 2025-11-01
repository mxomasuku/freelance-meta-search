// resources/js/lib/api.js
export const API_BASE = '';

/** Normalize a path so we never end up with /api/api/... */
function normalizeApiPath(path) {
  // strip origin if a full URL sneaks in
  let p = path.replace(/^https?:\/\/[^/]+/i, '');
  // ensure single leading slash
  p = '/' + p.replace(/^\/+/, '');
  // if it already starts with /api/, strip that so we add it once below
  if (p.startsWith('/api/')) p = p.slice(4); // remove leading "/api"
  if (p === '/api') p = '/';                 // edge case
  return p;
}

/** Unified JSON API with Bearer token */
export async function api(path, { method='GET', body, token, headers = {} } = {}) {
  const norm = normalizeApiPath(path);
  const res = await fetch(`/api${norm}`, {
    method,
    headers: {
      Accept: 'application/json',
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