import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../lib/http-error.js';
import { db } from '../../lib/supabase.js';

const UNIQUE_VIOLATION = '23505';

const newCategorySchema = z.object({
  name: z.string().trim().min(1).max(50),
  kind: z.enum(['income', 'expense']),
});
const categoryIdSchema = z.object({ id: z.uuid() });

interface CategoryRow {
  id: string;
  name: string;
  kind: 'income' | 'expense';
  /** Немає, доки не виконано міграцію 20261222060000. */
  is_archived?: boolean;
}

const toCategory = ({ id, name, kind, is_archived = false }: CategoryRow) => ({
  id,
  name,
  kind,
  is_archived,
});

/** Повертає видалену раніше категорію з такою самою назвою, якщо вона є. */
async function restoreCategory({ name, kind }: z.infer<typeof newCategorySchema>) {
  const { data: archived } = await db
    .from('categories')
    .select('*')
    .eq('kind', kind)
    .eq('is_archived', true)
    .throwOnError();
  const match = archived.find((row) => row.name.toLowerCase() === name.toLowerCase());
  if (!match) return null;
  await db.from('categories').update({ is_archived: false }).eq('id', match.id).throwOnError();
  return toCategory({ ...match, is_archived: false });
}

export const categoriesRouter = Router();

/** Разом із видаленими: вони потрібні для статистики за минулі місяці. */
categoriesRouter.get('/', async (_req, res) => {
  const { data } = await db
    .from('categories')
    .select('*')
    .order('created_at')
    .order('name')
    .throwOnError();
  res.json(data.map(toCategory));
});

categoriesRouter.post('/', async (req, res) => {
  const input = newCategorySchema.parse(req.body);
  // user_id: null робить категорію спільною.
  const { data, error } = await db
    .from('categories')
    .insert({ ...input, user_id: null })
    .select('*')
    .single();

  if (error?.code === UNIQUE_VIOLATION) {
    const restored = await restoreCategory(input);
    if (!restored) throw new HttpError(409, 'Category already exists');
    res.json(restored);
    return;
  }
  if (error) throw error;
  res.status(201).json(toCategory(data));
});

/** Ховає категорію й прибирає її ліміт. Операції лишаються без змін. */
categoriesRouter.delete('/:id', async (req, res) => {
  const { id } = categoryIdSchema.parse(req.params);
  const { data } = await db
    .from('categories')
    .update({ is_archived: true })
    .eq('id', id)
    .select('id')
    .throwOnError();
  if (data.length === 0) throw new HttpError(404, 'Category not found');
  await db.from('budgets').delete().eq('category_id', id).throwOnError();
  res.status(204).end();
});
