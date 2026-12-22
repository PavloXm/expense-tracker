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
    { label: 'Баланс за весь час', value: balance },
    { label: 'Доходи за місяць', value: income },
    {
      label: 'Витрати за місяць',
      value: expense,
      note:
        change !== null &&
        `${change > 0 ? '+' : ''}${change}% проти всього попереднього місяця (${formatMonthShort(previousMonth)})`,
    },
  ];

  return (
    <dl className="grid gap-4 sm:grid-cols-3">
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
