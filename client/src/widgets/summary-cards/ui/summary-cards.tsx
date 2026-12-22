import type { TransactionSummary } from '@/entities/transaction';
import { formatMoney } from '@/shared/lib/format';

export function SummaryCards({ summary }: { summary: TransactionSummary }) {
  const cards = [
    { label: 'Баланс', value: summary.balance },
    { label: 'Доходи', value: summary.income },
    { label: 'Витрати', value: summary.expense },
  ];

  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {cards.map(({ label, value }) => (
        <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="mt-1 text-xl font-semibold">{formatMoney(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
