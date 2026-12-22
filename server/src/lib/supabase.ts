import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };

/** Лише для перевірки токенів. */
export const supabaseAuth = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, { auth });

/** Клієнт від імені користувача: RLS у Postgres віддає лише його дані. */
export function createUserClient(accessToken: string) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
