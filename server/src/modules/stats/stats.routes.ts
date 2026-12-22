import { Router, type Request } from 'express';
import { z } from 'zod';
import { addMonths, monthRange, monthSchema } from '../../lib/month.js';
import type { AuthResponse } from '../../middleware/auth.js';

const monthlySchema = z.object({
  to: monthSchema,
  months: z.coerce.number().int().min(1).max(12).default(6),
});
const dailySchema = z.object({ month: monthSchema });

export const statsRouter = Router();

/** Суми за категоріями для кількох місяців, останній з яких `to`. */
statsRouter.get('/monthly', async (req: Request, res: AuthResponse) => {
  const { to, months } = monthlySchema.parse(req.query);
  const { data } = await res.locals.db
    .from('monthly_category_totals')
    .select('month, kind, category_id, total')
    .gte('month', addMonths(to, 1 - months))
    .lte('month', to)
    .order('month')
    .throwOnError();
  res.json(data);
});

/** Витрати за днями місяця. Днів без витрат у відповіді немає. */
statsRouter.get('/daily', async (req: Request, res: AuthResponse) => {
  const { from, before } = monthRange(dailySchema.parse(req.query).month);
  const { data } = await res.locals.db
    .from('daily_expense_totals')
    .select('day, total')
    .gte('day', from)
    .lt('day', before)
    .order('day')
    .throwOnError();
  res.json(data);
});
