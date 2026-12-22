import { Router } from 'express';
import { z } from 'zod';
import { addMonths, monthRange, monthSchema } from '../../lib/month.js';
import { db } from '../../lib/supabase.js';

const monthlySchema = z.object({
  to: monthSchema,
  months: z.coerce.number().int().min(1).max(12).default(6),
});
const rangeSchema = z
  .object({ from: z.iso.date().optional(), to: z.iso.date().optional() })
  .transform(({ from, to }, context) => {
    if (from && to && from <= to) return { from, to };
    if (!from && !to) return null;
    context.addIssue({ code: 'custom', message: 'Expected both dates, from <= to' });
    return z.NEVER;
  });
const dailySchema = z.object({ month: monthSchema });

const PAGE_SIZE = 1000;

export const statsRouter = Router();

/** Суми за категоріями для кількох місяців, останній з яких `to`. */
statsRouter.get('/monthly', async (req, res) => {
  const { to, months } = monthlySchema.parse(req.query);
  const { data } = await db
    .from('monthly_category_totals')
    .select('month, kind, category_id, total')
    .gte('month', addMonths(to, 1 - months))
    .lte('month', to)
    .order('month')
    .throwOnError();
  res.json(data);
});

/** Суми за категоріями за весь час або за проміжок `from`..`to`, обидва дні включно. */
statsRouter.get('/totals', async (req, res) => {
  const range = rangeSchema.parse(req.query);
  const readPage = async (offset: number) => {
    const last = offset + PAGE_SIZE - 1;
    if (!range) {
      const { data } = await db
        .from('monthly_category_totals')
        .select('category_id, total')
        .order('month')
        .order('category_id')
        .range(offset, last)
        .throwOnError();
      return data;
    }
    const { data } = await db
      .from('transactions')
      .select('category_id, amount')
      .gte('occurred_on', range.from)
      .lte('occurred_on', range.to)
      .order('id')
      .range(offset, last)
      .throwOnError();
    return data.map(({ category_id, amount }) => ({ category_id, total: amount }));
  };

  const cents = new Map<string, number>();
  // Supabase віддає не більше 1000 рядків за запит, тож читаємо сторінками.
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await readPage(offset);
    for (const { category_id, total } of page) {
      cents.set(category_id, (cents.get(category_id) ?? 0) + Math.round(total * 100));
    }
    if (page.length < PAGE_SIZE) break;
  }
  res.json([...cents].map(([category_id, sum]) => ({ category_id, total: sum / 100 })));
});

/** Витрати за днями місяця. Днів без витрат у відповіді немає. */
statsRouter.get('/daily', async (req, res) => {
  const { from, before } = monthRange(dailySchema.parse(req.query).month);
  const { data } = await db
    .from('daily_expense_totals')
    .select('day, total')
    .gte('day', from)
    .lt('day', before)
    .order('day')
    .throwOnError();
  res.json(data);
});
