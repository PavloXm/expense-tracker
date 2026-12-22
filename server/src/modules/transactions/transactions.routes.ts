import { Router } from 'express';
import { HttpError } from '../../lib/http-error.js';
import { monthRange } from '../../lib/month.js';
import { db, RLS_VIOLATION } from '../../lib/supabase.js';
import {
  extremesSchema,
  listTransactionsSchema,
  transactionIdSchema,
  transactionInputSchema,
} from './transactions.schema.js';

const COLUMNS = 'id, kind, amount, note, occurred_on, category:categories(id, name)';

type Kind = 'income' | 'expense';

/** Найбільша й найменша операція одного виду. Без місяця шукає за весь час. */
async function findExtremes(kind: Kind, month?: string) {
  const findFirst = async (ascending: boolean) => {
    let query = db.from('transactions').select(COLUMNS).eq('kind', kind);
    if (month) {
      const { from, before } = monthRange(month);
      query = query.gte('occurred_on', from).lt('occurred_on', before);
    }
    const { data } = await query
      .order('amount', { ascending })
      .order('occurred_on', { ascending: false })
      .order('id')
      .limit(1)
      .throwOnError();
    return data[0] ?? null;
  };
  const [largest, smallest] = await Promise.all([findFirst(false), findFirst(true)]);
  return { largest, smallest };
}

/** Помилка запису, зрозуміла клієнту, якщо категорія не підходить. */
function toWriteError(error: { code: string }) {
  return error.code === RLS_VIOLATION
    ? new HttpError(400, 'Category is unavailable or does not match the transaction kind')
    : error;
}

export const transactionsRouter = Router();

transactionsRouter.get('/', async (req, res) => {
  const { month, search, category_id, limit, offset } = listTransactionsSchema.parse(req.query);
  let query = db.from('transactions').select(COLUMNS);
  if (month) {
    const { from, before } = monthRange(month);
    query = query.gte('occurred_on', from).lt('occurred_on', before);
  }
  if (category_id) query = query.eq('category_id', category_id);
  // Символи %, _ і \ мають особливе значення в LIKE, тож шукаємо їх буквально.
  if (search) query = query.ilike('note', `%${search.replace(/[\\%_]/g, '\\$&')}%`);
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

transactionsRouter.get('/extremes', async (req, res) => {
  const { month } = extremesSchema.parse(req.query);
  const [income, expense] = await Promise.all([
    findExtremes('income', month),
    findExtremes('expense', month),
  ]);
  res.json({ income, expense });
});

transactionsRouter.post('/', async (req, res) => {
  const input = transactionInputSchema.parse(req.body);
  const { data, error } = await db
    .from('transactions')
    .insert(input)
    .select(COLUMNS)
    .single();

  if (error) throw toWriteError(error);
  res.status(201).json(data);
});

transactionsRouter.put('/:id', async (req, res) => {
  const { id } = transactionIdSchema.parse(req.params);
  const input = transactionInputSchema.parse(req.body);
  const { data, error } = await db
    .from('transactions')
    .update({ ...input, note: input.note ?? null })
    .eq('id', id)
    .select(COLUMNS)
    .maybeSingle();

  if (error) throw toWriteError(error);
  if (!data) throw new HttpError(404, 'Transaction not found');
  res.json(data);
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
