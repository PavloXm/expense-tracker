'use client';

import type { TransactionSummary } from '@/entities/transaction';
import { useMoney } from '@/shared/currency/context';
import { Headline } from './headline';

export function AllTimeSummary({ income, expense, balance }: TransactionSummary) {
  const { formatMoney } = useMoney();
  return (
    <Headline
      items={[
        { label: 'All-time income', value: formatMoney(income) },
        { label: 'All-time expenses', value: formatMoney(expense) },
        { label: 'All-time balance', value: formatMoney(balance) },
      ]}
    />
  );
}
