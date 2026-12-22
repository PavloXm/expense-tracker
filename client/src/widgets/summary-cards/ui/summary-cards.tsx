import { formatDate, formatMoney } from '@/shared/lib/format';
import type { RecentExpenses } from '../model/recent-expenses';

interface Props {
  /** Баланс за весь час. */
  balance: number;
  income: number;
  expense: number;
  /** Немає для майбутніх місяців. */
  recent: RecentExpenses | null;
}

function recentNote({ endDate, total, previousTotal }: RecentExpenses) {
  const period = `30 days to ${formatDate(endDate)}: ${formatMoney(total)}`;
  if (total === 0 || previousTotal === 0) return period;
  const change = Math.round((total / previousTotal - 1) * 100);
  return `${period}, ${change > 0 ? '+' : ''}${change}% vs the 30 days before`;
}

export function SummaryCards({ balance, income, expense, recent }: Props) {
  const cards = [
    { label: 'All-time balance', value: balance },
    { label: 'Income this month', value: income },
    {
      label: 'Expenses this month',
      value: expense,
      note: recent && recentNote(recent),
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {cards.map(({ label, value, note }) => (
        <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 first:col-span-2 sm:first:col-span-1">
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="mt-1 text-xl font-semibold">{formatMoney(value)}</dd>
          {note && <dd className="mt-1 text-sm text-slate-600">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
