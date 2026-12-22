import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../lib/http-error.js';
import { amountSchema } from '../../lib/money.js';
import { db, RLS_VIOLATION } from '../../lib/supabase.js';

const paramsSchema = z.object({ categoryId: z.uuid() });
const bodySchema = z.object({ amount: amountSchema });

export const budgetsRouter = Router();

budgetsRouter.get('/', async (_req, res) => {
  const { data } = await db.from('budgets').select('category_id, amount').throwOnError();
  res.json(data);
});

budgetsRouter.put('/:categoryId', async (req, res) => {
  const { categoryId } = paramsSchema.parse(req.params);
  const { amount } = bodySchema.parse(req.body);
  const budget = { category_id: categoryId, amount };
  const { error } = await db.from('budgets').upsert(budget, { onConflict: 'category_id' });

  if (error?.code === RLS_VIOLATION) {
    throw new HttpError(400, 'Budgets are available only for expense categories');
  }
  if (error) throw error;
  res.json(budget);
});

budgetsRouter.delete('/:categoryId', async (req, res) => {
  const { categoryId } = paramsSchema.parse(req.params);
  await db.from('budgets').delete().eq('category_id', categoryId).throwOnError();
  res.status(204).end();
});
