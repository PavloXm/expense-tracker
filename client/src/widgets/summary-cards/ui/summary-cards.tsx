'use client';

import type { ReactNode } from 'react';
import { useMoney } from '@/shared/currency/context';
import type { RecentExpenses } from '../model/recent-expenses';

interface Props {
  /** Баланс за весь час. */
  balance: number;
  income: number;
  expense: number;
  recent: RecentExpenses;
}

function changeText({ total, previousTotal }: RecentExpenses) {
  if (total === 0 || previousTotal === 0) return null;
  const percent = Math.round((total / previousTotal - 1) * 100);
  if (percent === 0) return 'Same as the 30 days before';
  return `${Math.abs(percent)}% ${percent > 0 ? 'more' : 'less'} than the 30 days before`;
}

export function SummaryCards({ balance, income, expense, recent }: Props) {
  const { formatMoney } = useMoney();
  const rows: { label: string; value: number; note?: ReactNode }[] = [
    { label: 'Income this month', value: income },
    { label: 'Spent in last 30 days', value: recent.total, note: changeText(recent) },
    { label: 'All-time balance', value: balance },
  ];

  return (
    <dl className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-2">
      <div>
        <dt>Expenses this month</dt>
        <dd className="font-display text-6xl leading-none font-extrabold tracking-tight text-accent sm:text-8xl">
          {formatMoney(expense)}
        </dd>
      </div>
      <div className="divide-y divide-line">
        {rows.map(({ label, value, note }) => (
          <div key={label} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-2">
            <dt>{label}</dt>
            <dd className="font-display text-2xl font-bold">{formatMoney(value)}</dd>
            {note && <dd className="col-span-2 text-sm text-muted">{note}</dd>}
          </div>
        ))}
      </div>
    </dl>
  );
}
