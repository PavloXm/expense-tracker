import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../lib/http-error.js';
import { db } from '../../lib/supabase.js';

const COLUMNS = 'id, name, kind';
const UNIQUE_VIOLATION = '23505';

const newCategorySchema = z.object({
  name: z.string().trim().min(1).max(50),
  kind: z.enum(['income', 'expense']),
});

export const categoriesRouter = Router();

categoriesRouter.get('/', async (_req, res) => {
  const { data } = await db
    .from('categories')
    .select(COLUMNS)
    .order('created_at')
    .order('name')
    .throwOnError();
  res.json(data);
});

categoriesRouter.post('/', async (req, res) => {
  const { name, kind } = newCategorySchema.parse(req.body);
  // user_id: null робить категорію спільною.
  const { data, error } = await db
    .from('categories')
    .insert({ name, kind, user_id: null })
    .select(COLUMNS)
    .single();

  if (error?.code === UNIQUE_VIOLATION) throw new HttpError(409, 'Category already exists');
  if (error) throw error;
  res.status(201).json(data);
});
