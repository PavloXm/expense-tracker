import { Router } from 'express';
import { HttpError } from '../../lib/http-error.js';
import { monthRange } from '../../lib/month.js';
import { db } from '../../lib/supabase.js';
import {
  createTransactionSchema,
  listTransactionsSchema,
  transactionIdSchema,
} from './transactions.schema.js';

const COLUMNS = 'id, kind, amount, note, occurred_on, category:categories(id, name)';
const RLS_VIOLATION = '42501';

export const transactionsRouter = Router();

transactionsRouter.get('/', async (req, res) => {
  const { month, limit, offset } = listTransactionsSchema.parse(req.query);
  let query = db.from('transactions').select(COLUMNS);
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

transactionsRouter.get('/summary', async (_req, res) => {
  const { data } = await db
    .from('transaction_summary')
    .select('income, expense, balance')
    .single()
    .throwOnError();
  res.json(data);
});

transactionsRouter.post('/', async (req, res) => {
  const input = createTransactionSchema.parse(req.body);
  const { data, error } = await db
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

transactionsRouter.delete('/:id', async (req, res) => {
  const { id } = transactionIdSchema.parse(req.params);
  const { data } = await db
    .from('transactions')
    .delete()
    .eq('id', id)
    .select('id')
    .throwOnError();
  if (data.length === 0) throw new HttpError(404, 'Transaction not found');
  res.status(204).end();
});
