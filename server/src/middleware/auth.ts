import type { SupabaseClient } from '@supabase/supabase-js';
import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../lib/http-error.js';
import { createUserClient, supabaseAuth } from '../lib/supabase.js';

export type AuthResponse = Response<unknown, { db: SupabaseClient }>;

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new HttpError(401, 'Authentication required');

  const { data, error } = await supabaseAuth.auth.getClaims(token);
  if (error || !data) throw new HttpError(401, 'Invalid or expired token');

  res.locals.db = createUserClient(token);
  next();
}
