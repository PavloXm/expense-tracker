'use client';

import type { ReactNode } from 'react';
import { useMoney } from '@/shared/currency/context';
import { formatDate } from '@/shared/lib/format';
import type { Transaction } from '../model/types';

interface Props {
  transactions: Transaction[];
  emptyText: string;
  showDate?: boolean;
  renderIcon?: (transaction: Transaction) => ReactNode;
  renderAction?: (transaction: Transaction) => ReactNode;
}

export function TransactionList({
  transactions,
  emptyText,
  showDate,
  renderIcon,
  renderAction,
}: Props) {
  const { formatMoney } = useMoney();
  if (transactions.length === 0) {
    return <p className="text-sm text-muted">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-line">
      {transactions.map((transaction) => {
        const details = [showDate && formatDate(transaction.occurred_on), transaction.note]
          .filter(Boolean)
          .join(' · ');
        return (
          <li key={transaction.id} className="flex items-center gap-3 py-2.5">
            {renderIcon?.(transaction)}
            <div className="min-w-0 flex-1">
              <p className="font-medium">{transaction.category.name}</p>
              {details && <p className="text-sm break-words text-muted">{details}</p>}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-x-4 sm:flex-row sm:items-center">
              <span
                className={`font-display text-lg font-bold ${
                  transaction.kind === 'income' ? 'text-accent' : ''
                }`}
              >
                {transaction.kind === 'income' ? '+' : '−'}
                {formatMoney(transaction.amount)}
              </span>
              {renderAction?.(transaction)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
