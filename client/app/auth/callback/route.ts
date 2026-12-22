import { NextResponse, type NextRequest } from 'next/server';
import { createServerSupabase } from '@/shared/supabase/server';

/** Сюди веде посилання з листа підтвердження пошти. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL('/', request.url));
  }
  return NextResponse.redirect(new URL('/login', request.url));
}
