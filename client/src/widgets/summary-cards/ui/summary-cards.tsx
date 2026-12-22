import type { ReactNode } from 'react';
import { formatDayMonth, formatMoney } from '@/shared/lib/format';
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
      <span className={`font-semibold ${isMore ? 'text-rose-700' : 'text-emerald-700'}`}>
        {isMore ? '↑' : '↓'} {Math.abs(percent)}% {isMore ? 'more' : 'less'}
      </span>{' '}
      than the 30 days before
    </>
  );
}

export function SummaryCards({ balance, income, expense, recent, today }: Props) {
  const cards: { label: string; value: number; note?: ReactNode }[] = [
    { label: 'All-time balance', value: balance },
    { label: 'Income this month', value: income },
    { label: 'Expenses this month', value: expense },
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
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map(({ label, value, note }) => (
        <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="mt-1 text-xl font-semibold">{formatMoney(value)}</dd>
          {note && <dd className="mt-1 text-sm text-slate-600">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
