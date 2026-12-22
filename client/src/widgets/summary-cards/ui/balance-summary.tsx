'use client';

import { useMoney } from '@/shared/currency/context';
import { Headline } from './headline';

export function BalanceSummary({ balance }: { balance: number }) {
  const { formatMoney } = useMoney();
  return (
    <dl>
      <Headline label="All-time balance" value={formatMoney(balance)} />
    </dl>
  );
}
