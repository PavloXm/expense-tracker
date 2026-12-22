import { createBrowserClient } from '@supabase/ssr';
import { env } from '@/shared/config/env';

export function createBrowserSupabase() {
  return createBrowserClient(env.supabaseUrl, env.supabaseKey);
}

export async function getBrowserToken() {
  const { data } = await createBrowserSupabase().auth.getSession();
  if (!data.session) throw new Error('Your session has expired. Please sign in again.');
  return data.session.access_token;
}
