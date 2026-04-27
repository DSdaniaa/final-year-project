import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';

/**
 * Supabase email-confirmation / magic-link callback.
 * Exchanges the `?code=...` query for a real session cookie,
 * then redirects into the app.
 */
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
