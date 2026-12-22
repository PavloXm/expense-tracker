'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CategoryIcon } from '@/entities/category';
import {
  getTransactions,
  MAX_PAGE_SIZE,
  type Transaction,
  type TransactionKind,
} from '@/entities/transaction';
import { dayPath } from '@/shared/config/routes';
import { useMoney } from '@/shared/currency/context';
import { formatDate } from '@/shared/lib/format';
import { formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { useMonthData } from '../model/use-month-data';
import { MonthSelect } from './month-select';

const loadTransactions = (month: string) => getTransactions({ month, limit: MAX_PAGE_SIZE });

function findExtremes(transactions: Transaction[], kind: TransactionKind) {
  const sorted = transactions
    .filter((transaction) => transaction.kind === kind)
    .sort((a, b) => b.amount - a.amount);
  return { largest: sorted.at(0), smallest: sorted.at(-1) };
}

interface Props {
  month: string;
  initialTransactions: Record<string, Transaction[]>;
}

/** Найбільша й найменша окремі операції місяця. */
export function MonthExtremes({ month, initialTransactions }: Props) {
  const { formatMoney } = useMoney();
  const [selected, setSelected] = useState(month);
  const { data, hasError } = useMonthData([selected], initialTransactions, loadTransactions);

  const transactions = data[selected];
  const income = findExtremes(transactions ?? [], 'income');
  const expense = findExtremes(transactions ?? [], 'expense');
  const items = [
    { label: 'Largest income', transaction: income.largest, empty: 'No income' },
    { label: 'Smallest income', transaction: income.smallest, empty: 'No income' },
    { label: 'Largest expense', transaction: expense.largest, empty: 'No expenses' },
    { label: 'Smallest expense', transaction: expense.smallest, empty: 'No expenses' },
  ];

  return (
    <Card title="Largest and smallest" description="Single transactions of the month">
      <div className="mb-4 sm:max-w-60">
        <MonthSelect label="Month" value={selected} onChange={setSelected} include={[month]} />
      </div>
      {hasError ? (
        <p role="alert" className="text-sm text-rose-700">
          Could not load {formatMonth(selected)}. Please choose it again.
        </p>
      ) : !transactions ? (
        <p className="text-sm text-slate-600">Loading…</p>
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ label, transaction, empty }) => (
            <div key={label} className="min-w-0 rounded-lg border border-slate-200 p-4">
              <dt className="text-sm text-slate-600">{label}</dt>
              {transaction ? (
                <>
                  <dd
                    className={`mt-1 text-xl font-semibold ${
                      transaction.kind === 'income' ? 'text-teal-700' : ''
                    }`}
                  >
                    {formatMoney(transaction.amount)}
                  </dd>
                  <dd className="mt-3 flex items-center gap-3 text-sm">
                    <CategoryIcon name={transaction.category.name} />
                    <span className="min-w-0">
                      <span className="block font-medium break-words">
                        {transaction.category.name}
                      </span>
                      <Link
                        href={dayPath(transaction.occurred_on)}
                        className="text-teal-700 underline hover:text-teal-900"
                      >
                        {formatDate(transaction.occurred_on)}
                      </Link>
                    </span>
                  </dd>
                </>
              ) : (
                <dd className="mt-1 text-sm">{empty}</dd>
              )}
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}
