'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CategoryIcon } from '@/entities/category';
import {
  getTransactionExtremes,
  type Transaction,
  type TransactionExtremes,
} from '@/entities/transaction';
import { dayPath } from '@/shared/config/routes';
import { useMoney } from '@/shared/currency/context';
import { formatDate } from '@/shared/lib/format';
import { formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { useMonthData } from '../model/use-month-data';
import { MonthSelect } from './month-select';

interface TileProps {
  label: string;
  transaction: Transaction | null;
}

function Tile({ label, transaction }: TileProps) {
  const { formatMoney } = useMoney();
  return (
    <div className="min-w-0 rounded-lg border border-slate-200 p-4">
      <dt className="text-sm text-slate-600">{label}</dt>
      {transaction ? (
        <>
          <dd className="mt-1 text-xl font-semibold">{formatMoney(transaction.amount)}</dd>
          <dd className="mt-3 flex items-center gap-3 text-sm">
            <CategoryIcon name={transaction.category.name} />
            <span className="min-w-0">
              <span className="block font-medium break-words">{transaction.category.name}</span>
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
        <dd className="mt-1 text-sm">No records</dd>
      )}
    </div>
  );
}

interface Props {
  month: string;
  allTime: TransactionExtremes;
  initialExtremes: Record<string, TransactionExtremes>;
}

/** Найбільші й найменші окремі операції: за весь час, а витрати ще й за місяць. */
export function Extremes({ month, allTime, initialExtremes }: Props) {
  const [selected, setSelected] = useState(month);
  const { data, hasError } = useMonthData([selected], initialExtremes, getTransactionExtremes);
  const monthly = data[selected]?.expense;

  return (
    <Card title="Largest and smallest" description="Single transactions">
      <h3 className="mb-3 text-sm font-semibold">All time</h3>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="Largest income" transaction={allTime.income.largest} />
        <Tile label="Smallest income" transaction={allTime.income.smallest} />
        <Tile label="Largest expense" transaction={allTime.expense.largest} />
        <Tile label="Smallest expense" transaction={allTime.expense.smallest} />
      </dl>

      <h3 className="mt-6 mb-3 text-sm font-semibold">Expenses in a month</h3>
      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <MonthSelect label="Month" value={selected} onChange={setSelected} include={[month]} />
        </div>
        {hasError ? (
          <p role="alert" className="text-sm text-rose-700 sm:col-span-2">
            Could not load {formatMonth(selected)}. Please choose it again.
          </p>
        ) : !monthly ? (
          <p className="text-sm text-slate-600 sm:col-span-2">Loading…</p>
        ) : (
          <dl className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
            <Tile label="Largest expense" transaction={monthly.largest} />
            <Tile label="Smallest expense" transaction={monthly.smallest} />
          </dl>
        )}
      </div>
    </Card>
  );
}
