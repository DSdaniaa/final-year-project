import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const PUBLIC_PATHS = new Set(['/', '/login', '/signup']);

/**
 * Strip Max-Age/Expires so all auth cookies become session cookies
 * (the user has to sign in again after closing the app).
 */
function asSessionCookie(options = {}) {
  const { maxAge, expires, ...rest } = options;
  return rest;
}

export async function middleware(request) {
  const response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value;
        },
        set(name, value, options) {
          response.cookies.set({ name, value, ...asSessionCookie(options) });
        },
        remove(name, options) {
          response.cookies.set({ name, value: '', ...asSessionCookie(options) });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.has(path);
  const isAuthCallback = path.startsWith('/auth/');

  // Not authenticated → bounce to /login (unless on public/auth route)
  if (!user && !isPublic && !isAuthCallback) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Authenticated user visiting login/signup → send to dashboard
  if (user && (path === '/login' || path === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // ── Onboarding rule (survey is shown ONLY for first-time signups) ──
  //   • New signup  → profile.onboarded = false  → forced to /survey
  //   • Survey done → DB trigger flips onboarded = true → never shown again
  //   • Returning login → onboarded already true → goes straight to /dashboard
  if (user && !isAuthCallback && path !== '/') {
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarded')
      .eq('id', user.id)
      .single();

    const onboarded = profile?.onboarded === true;

    if (!onboarded && path !== '/survey') {
      return NextResponse.redirect(new URL('/survey', request.url));
    }
    if (onboarded && path === '/survey') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    // Run on every page except static assets and PWA files
    '/((?!_next/static|_next/image|favicon.ico|icons|manifest.json|sw.js|workbox-).*)',
  ],
};
