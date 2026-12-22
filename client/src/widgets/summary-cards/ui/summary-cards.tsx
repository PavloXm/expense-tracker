'use client';

import type { ReactNode } from 'react';
import { useMoney } from '@/shared/currency/context';
import { formatDayMonth } from '@/shared/lib/format';
import type { RecentExpenses } from '../model/recent-expenses';

interface Props {
  /** Баланс за весь час. */
  balance: number;
  income: number;
  expense: number;
  /** Немає для майбутніх місяців. */
  recent: RecentExpenses | null;
  today: string;
}

function Change({ total, previousTotal }: RecentExpenses) {
  if (total === 0 || previousTotal === 0) return null;
  const percent = Math.round((total / previousTotal - 1) * 100);
  if (percent === 0) return 'Same as the 30 days before';
  const isMore = percent > 0;
  return (
    <>
      <span className={`font-semibold ${isMore ? 'text-amber-700' : 'text-teal-700'}`}>
        {isMore ? '↑' : '↓'} {Math.abs(percent)}% {isMore ? 'more' : 'less'}
      </span>{' '}
      than the 30 days before
    </>
  );
}

export function SummaryCards({ balance, income, expense, recent, today }: Props) {
  const { formatMoney } = useMoney();
  const cards: { label: string; value: number; note?: ReactNode }[] = [
    { label: 'All-time balance', value: balance },
    { label: 'Income this month', value: income },
  ];
  if (recent) {
    cards.push({
      label:
        recent.endDate === today
          ? 'Spent in last 30 days'
          : `Spent in 30 days to ${formatDayMonth(recent.endDate)}`,
      value: recent.total,
      note: <Change {...recent} />,
    });
  }

  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
      <div className="col-span-2 rounded-xl bg-teal-700 p-4 text-white lg:col-span-1">
        <dt className="text-sm">Expenses this month</dt>
        <dd className="mt-1 text-4xl font-semibold">{formatMoney(expense)}</dd>
      </div>
      {cards.map(({ label, value, note }) => (
        <div
          key={label}
          className="rounded-xl border border-slate-200 bg-white p-4 max-lg:last:even:col-span-2"
        >
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="mt-1 text-xl font-semibold">{formatMoney(value)}</dd>
          {note && <dd className="mt-1 text-sm text-slate-600">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
