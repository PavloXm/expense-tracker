import { z } from 'zod';
import { amountSchema } from '../../lib/money.js';
import { monthSchema } from '../../lib/month.js';

export const transactionInputSchema = z.object({
  kind: z.enum(['income', 'expense']),
  amount: amountSchema,
  category_id: z.uuid(),
  note: z.string().trim().max(200).optional(),
  occurred_on: z.iso.date(),
});

export const listTransactionsSchema = z.object({
  month: monthSchema.optional(),
  search: z.string().trim().max(200).optional(),
  category_id: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(500).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const transactionIdSchema = z.object({ id: z.uuid() });

export const extremesSchema = z.object({ month: monthSchema.optional() });
