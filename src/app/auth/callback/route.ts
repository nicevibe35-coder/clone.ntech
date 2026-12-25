import { NextResponse, type NextRequest } from 'next/server';
import { safeNextPath } from '@/lib/auth';
import { createOfflineServerClient } from '@/lib/offline/client';

// Receives the link from confirmation and password-reset emails and exchanges it for a session.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeNextPath(searchParams.get('next'), '/profile');

  if (code) {
    const supabase = await createOfflineServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
  }
  return NextResponse.redirect(new URL('/sign-in?error=link', origin));
}
