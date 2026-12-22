import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

/** Входу немає, тож усі запити виконуються від ролі anon. */
export const db = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

/** Код Postgres, коли запис не пройшов перевірку RLS. */
export const RLS_VIOLATION = '42501';
