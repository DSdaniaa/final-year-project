import { createClient } from './supabase';

/**
 * Resolve the API base URL.
 * - In the browser: use the current hostname so the same code works on both
 *   desktop (localhost) and a phone visiting via the laptop's LAN IP.
 * - On the server (SSR): fall back to env or localhost.
 */
function getApiBase() {
  if (typeof window === 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
  }
  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:8000/api/v1`;
}

async function authHeader() {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const DEFAULT_TIMEOUT_MS = 60_000; // OpenAI vision can take up to ~30s

async function fetchWithTimeout(url, init, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: ac.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function readError(res, fallback) {
  try {
    const body = await res.json();
    return body?.detail || body?.error || fallback;
  } catch {
    return fallback;
  }
}

export async function apiGet(path) {
  const headers = await authHeader();
  let res;
  try {
    res = await fetchWithTimeout(`${getApiBase()}${path}`, { headers });
  } catch (e) {
    if (e.name === 'AbortError') throw new Error(`Request timed out after 60s — is the backend running?`);
    throw new Error(`Network error reaching backend: ${e.message}`);
  }
  if (!res.ok) throw new Error(await readError(res, `GET ${path} failed (${res.status})`));
  return res.json();
}

export async function apiPost(path, body, isFormData = false) {
  const headers = await authHeader();
  const init = { method: 'POST', headers };

  if (isFormData) {
    init.body = body;
  } else {
    init.headers = { ...headers, 'Content-Type': 'application/json' };
    init.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetchWithTimeout(`${getApiBase()}${path}`, init);
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error(
        'Request timed out after 60s. The backend may be down, or the AI request is unusually slow.'
      );
    }
    throw new Error(
      `Cannot reach backend at ${getApiBase()}. Is it running on port 8000?`
    );
  }

  if (!res.ok) {
    throw new Error(await readError(res, `POST ${path} failed (${res.status})`));
  }
  return res.json();
}
