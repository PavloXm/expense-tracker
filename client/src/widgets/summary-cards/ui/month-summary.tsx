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
    <Headline label={`Expenses in ${monthName}`} value={formatMoney(expense)}>
      <div>
        <dt>Income in {monthName}</dt>
        <dd className="font-display text-4xl leading-none font-bold sm:text-5xl">
          {formatMoney(income)}
        </dd>
      </div>
    </Headline>
  );
}
