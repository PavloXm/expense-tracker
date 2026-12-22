'use client';

import { useMoney } from '@/shared/currency/context';
import { formatMonthName } from '@/shared/lib/month';
import { Headline } from './headline';

interface Props {
  month: string;
  income: number;
  expense: number;
}

export function MonthSummary({ month, income, expense }: Props) {
  const { formatMoney } = useMoney();
  const monthName = formatMonthName(month);

  return (
    <dl className="space-y-6">
      <Headline label={`Expenses in ${monthName}`} value={formatMoney(expense)} />
      <div className="flex items-baseline justify-between gap-4 border-y border-line py-2">
        <dt>Income in {monthName}</dt>
        <dd className="font-display text-2xl font-bold">{formatMoney(income)}</dd>
      </div>
    </dl>
  );
}
