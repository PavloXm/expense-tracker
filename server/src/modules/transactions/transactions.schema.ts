import { z } from 'zod';
import { monthSchema } from '../../lib/month.js';

export const createTransactionSchema = z.object({
  kind: z.enum(['income', 'expense']),
  amount: z.number().positive().max(9_999_999_999.99).multipleOf(0.01),
  category_id: z.uuid(),
  note: z.string().trim().max(200).optional(),
  occurred_on: z.iso.date(),
});

export const listTransactionsSchema = z.object({
  month: monthSchema.optional(),
  limit: z.coerce.number().int().min(1).max(500).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const transactionIdSchema = z.object({ id: z.uuid() });
