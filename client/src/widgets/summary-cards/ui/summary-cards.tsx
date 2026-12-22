import { formatMoney } from '@/shared/lib/format';
import { formatMonthShort } from '@/shared/lib/month';

interface Props {
  /** Баланс за весь час. */
  balance: number;
  income: number;
  expense: number;
  previousExpense: number;
  previousMonth: string;
}

export function SummaryCards({ balance, income, expense, previousExpense, previousMonth }: Props) {
  const change =
    expense > 0 && previousExpense > 0
      ? Math.round((expense / previousExpense - 1) * 100)
      : null;
  const cards = [
    { label: 'All-time balance', value: balance },
    { label: 'Income this month', value: income },
    {
      label: 'Expenses this month',
      value: expense,
      note:
        change !== null &&
        `${change > 0 ? '+' : ''}${change}% vs the whole previous month (${formatMonthShort(previousMonth)})`,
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
