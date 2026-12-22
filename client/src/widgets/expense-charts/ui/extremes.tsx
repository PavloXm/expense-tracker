'use client';

import Link from 'next/link';
import { useState } from 'react';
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

interface RowProps {
  label: string;
  transaction: Transaction | null;
}

function Row({ label, transaction }: RowProps) {
  const { formatMoney } = useMoney();
  return (
    <div className="flex items-baseline gap-4 py-2.5">
      <dt className="min-w-0 flex-1">
        {label}
        {transaction && (
          <span className="block text-sm text-muted">
            {transaction.category.name},{' '}
            <Link
              href={dayPath(transaction.occurred_on)}
              className="text-accent underline hover:text-ink"
            >
              {formatDate(transaction.occurred_on)}
            </Link>
          </span>
        )}
      </dt>
      <dd className={transaction ? 'font-display text-2xl font-bold' : 'text-muted'}>
        {transaction ? formatMoney(transaction.amount) : 'No records'}
      </dd>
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
      <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-2">
        <div>
          <h3 className="font-bold">All time</h3>
          <dl className="mt-1 divide-y divide-line">
            <Row label="Largest income" transaction={allTime.income.largest} />
            <Row label="Smallest income" transaction={allTime.income.smallest} />
            <Row label="Largest expense" transaction={allTime.expense.largest} />
            <Row label="Smallest expense" transaction={allTime.expense.smallest} />
          </dl>
        </div>
        <div>
          <h3 className="mb-3 font-bold">Expenses in a month</h3>
          <MonthSelect label="Month" value={selected} onChange={setSelected} include={[month]} />
          {hasError ? (
            <p role="alert" className="mt-3 text-sm text-alert">
              Could not load {formatMonth(selected)}. Please choose it again.
            </p>
          ) : !monthly ? (
            <p className="mt-3 text-sm text-muted">Loading…</p>
          ) : (
            <dl className="mt-1 divide-y divide-line">
              <Row label="Largest expense" transaction={monthly.largest} />
              <Row label="Smallest expense" transaction={monthly.smallest} />
            </dl>
          )}
        </div>
      </div>
    </Card>
  );
}
