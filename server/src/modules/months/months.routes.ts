import { Router, type Request } from 'express';
import { z } from 'zod';
import { monthSchema } from '../../lib/month.js';
import type { AuthResponse } from '../../middleware/auth.js';

const monthPageSchema = z.object({ month: monthSchema });

export const monthsRouter = Router();

monthsRouter.get('/', async (_req: Request, res: AuthResponse) => {
  const { data } = await res.locals.db
    .from('month_list')
    .select('month, pinned, has_data')
    .order('month')
    .throwOnError();
  res.json(data);
});

monthsRouter.post('/', async (req: Request, res: AuthResponse) => {
  const { month } = monthPageSchema.parse(req.body);
  await res.locals.db
    .from('month_pages')
    .upsert({ month }, { onConflict: 'user_id,month', ignoreDuplicates: true })
    .throwOnError();
  res.status(201).json({ month });
});

// Прибирає лише сторінку. Операції місяця залишаються.
monthsRouter.delete('/:month', async (req: Request, res: AuthResponse) => {
  const { month } = monthPageSchema.parse(req.params);
  await res.locals.db.from('month_pages').delete().eq('month', month).throwOnError();
  res.status(204).end();
});
