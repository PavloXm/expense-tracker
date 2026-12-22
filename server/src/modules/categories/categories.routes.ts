import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../lib/http-error.js';
import { db, RLS_VIOLATION } from '../../lib/supabase.js';

const COLUMNS = 'id, name, kind';
const UNIQUE_VIOLATION = '23505';
/** Код залежить від версії Postgres: з 18-ї on delete restrict дає 23001. */
const FOREIGN_KEY_VIOLATIONS = ['23503', '23001'];

const newCategorySchema = z.object({
  name: z.string().trim().min(1).max(50),
  kind: z.enum(['income', 'expense']),
});

const categoryIdSchema = z.object({ id: z.uuid() });
const deleteQuerySchema = z.object({ move_to: z.uuid().optional() });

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

/** Операції категорії переходять до `move_to`. Без нього можна видалити лише порожню категорію. */
categoriesRouter.delete('/:id', async (req, res) => {
  const { id } = categoryIdSchema.parse(req.params);
  const { move_to } = deleteQuerySchema.parse(req.query);
  if (move_to === id) throw new HttpError(400, 'Cannot move transactions to the same category');

  const { data: isDeleted, error } = await db.rpc('delete_category', {
    p_id: id,
    p_move_to: move_to ?? null,
  });

  if (error && FOREIGN_KEY_VIOLATIONS.includes(error.code)) {
    throw new HttpError(409, 'Category has transactions or the target category does not exist');
  }
  if (error?.code === RLS_VIOLATION) {
    throw new HttpError(400, 'Target category is unavailable or has another kind');
  }
  if (error) throw error;
  if (!isDeleted) throw new HttpError(404, 'Category not found');
  res.status(204).end();
});
