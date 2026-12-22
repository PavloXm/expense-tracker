import { Router } from 'express';
import { z } from 'zod';
import { monthSchema } from '../../lib/month.js';
import { db } from '../../lib/supabase.js';

const monthPageSchema = z.object({ month: monthSchema });

export const monthsRouter = Router();

monthsRouter.get('/', async (_req, res) => {
  const { data } = await db
    .from('month_list')
    .select('month, pinned, has_data')
    .order('month')
    .throwOnError();
  res.json(data);
});

monthsRouter.post('/', async (req, res) => {
  const { month } = monthPageSchema.parse(req.body);
  await db
    .from('month_pages')
    .upsert({ month }, { onConflict: 'month', ignoreDuplicates: true })
    .throwOnError();
  res.status(201).json({ month });
});

// Прибирає лише сторінку. Операції місяця залишаються.
monthsRouter.delete('/:month', async (req, res) => {
  const { month } = monthPageSchema.parse(req.params);
  await db.from('month_pages').delete().eq('month', month).throwOnError();
  res.status(204).end();
});
