import { Router } from 'express';
import { db } from '../../lib/supabase.js';

export const categoriesRouter = Router();

categoriesRouter.get('/', async (_req, res) => {
  const { data } = await db
    .from('categories')
    .select('id, name, kind')
    .order('created_at')
    .order('name')
    .throwOnError();
  res.json(data);
});
