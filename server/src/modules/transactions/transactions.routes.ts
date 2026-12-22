import { Router, type Request } from 'express';
import { HttpError } from '../../lib/http-error.js';
import { monthRange } from '../../lib/month.js';
import type { AuthResponse } from '../../middleware/auth.js';
import {
  createTransactionSchema,
  listTransactionsSchema,
  transactionIdSchema,
} from './transactions.schema.js';

const COLUMNS = 'id, kind, amount, note, occurred_on, category:categories(id, name)';
const RLS_VIOLATION = '42501';

export const transactionsRouter = Router();

transactionsRouter.get('/', async (req: Request, res: AuthResponse) => {
  const { month, limit, offset } = listTransactionsSchema.parse(req.query);
  let query = res.locals.db.from('transactions').select(COLUMNS);
  if (month) {
    const { from, before } = monthRange(month);
    query = query.gte('occurred_on', from).lt('occurred_on', before);
  }
  const { data } = await query
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false })
    .order('id')
    .range(offset, offset + limit - 1)
    .throwOnError();
  res.json(data);
});

transactionsRouter.get('/summary', async (_req: Request, res: AuthResponse) => {
  const { data } = await res.locals.db
    .from('transaction_summary')
    .select('income, expense, balance')
    .single()
    .throwOnError();
  res.json(data);
});

transactionsRouter.post('/', async (req: Request, res: AuthResponse) => {
  const input = createTransactionSchema.parse(req.body);
  const { data, error } = await res.locals.db
    .from('transactions')
    .insert(input)
    .select(COLUMNS)
    .single();

  if (error?.code === RLS_VIOLATION) {
    throw new HttpError(400, 'Category is unavailable or does not match the transaction kind');
  }
  if (error) throw error;
  res.status(201).json(data);
});

transactionsRouter.delete('/:id', async (req: Request, res: AuthResponse) => {
  const { id } = transactionIdSchema.parse(req.params);
  const { data } = await res.locals.db
    .from('transactions')
    .delete()
    .eq('id', id)
    .select('id')
    .throwOnError();
  if (data.length === 0) throw new HttpError(404, 'Transaction not found');
  res.status(204).end();
});
