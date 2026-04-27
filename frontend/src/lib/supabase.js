import { createBrowserClient } from '@supabase/ssr';

/**
 * Browser Supabase client.
 *
 * IMPORTANT: All auth cookies are written WITHOUT `Max-Age` or `Expires`,
 * which makes them session cookies. They die when the browser/PWA window
 * is closed, so the user has to sign in again every time they open the
 * app — a deliberate security choice for SkinVision.
 */

function asSessionCookie(options = {}) {
  // Drop persistence — keep everything else (path, sameSite, secure, domain).
  const { maxAge, expires, ...rest } = options;
  return rest;
}

function getCookie(name) {
  if (typeof document === 'undefined') return undefined;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = document.cookie.match(new RegExp('(^|; )' + escaped + '=([^;]*)'));
  return m ? decodeURIComponent(m[2]) : undefined;
}

function setCookie(name, value, options) {
  if (typeof document === 'undefined') return;
  const o = asSessionCookie(options);
  let s = encodeURIComponent(name) + '=' + encodeURIComponent(value);
  if (o.path) s += '; Path=' + o.path;
  if (o.domain) s += '; Domain=' + o.domain;
  if (o.sameSite) {
    s += '; SameSite=' + (o.sameSite === true ? 'Strict' : o.sameSite);
  }
  if (o.secure) s += '; Secure';
  // Deliberately omit Max-Age and Expires → session cookie.
  document.cookie = s;
}

function removeCookie(name, options = {}) {
  if (typeof document === 'undefined') return;
  document.cookie =
    encodeURIComponent(name) +
    '=; Path=' + (options.path || '/') +
    '; Expires=Thu, 01 Jan 1970 00:00:00 GMT';
}

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: { get: getCookie, set: setCookie, remove: removeCookie },
    }
  );
}
