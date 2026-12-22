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
    <Headline
      items={[
        { label: `Expenses in ${monthName}`, value: formatMoney(expense) },
        { label: `Income in ${monthName}`, value: formatMoney(income) },
      ]}
    />
  );
}
