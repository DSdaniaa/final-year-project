import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Server-side Supabase client. Reads/writes session via cookies.
 *
 * Strips Max-Age/Expires on every cookie write so sessions are ephemeral
 * (logout on app restart). See lib/supabase.js for the same logic on the
 * browser side.
 */

function asSessionCookie(options = {}) {
  const { maxAge, expires, ...rest } = options;
  return rest;
}

export function createClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set(name, value, options) {
          try {
            cookieStore.set({ name, value, ...asSessionCookie(options) });
          } catch {
            // Server Components can't set cookies — middleware handles it.
          }
        },
        remove(name, options) {
          try {
            cookieStore.set({ name, value: '', ...asSessionCookie(options) });
          } catch {
            // ditto
          }
        },
      },
    }
  );
}
