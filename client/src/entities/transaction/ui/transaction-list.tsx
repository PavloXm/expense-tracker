import type { ReactNode } from 'react';
import { formatDate, formatMoney } from '@/shared/lib/format';
import type { Transaction } from '../model/types';

interface Props {
  transactions: Transaction[];
  emptyText: string;
  showDate?: boolean;
  renderAction?: (transaction: Transaction) => ReactNode;
}

export function TransactionList({ transactions, emptyText, showDate, renderAction }: Props) {
  if (transactions.length === 0) {
    return <p className="text-sm text-slate-600">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-slate-200">
      {transactions.map((transaction) => {
        const details = [showDate && formatDate(transaction.occurred_on), transaction.note]
          .filter(Boolean)
          .join(' · ');
        return (
          <li key={transaction.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
            <div className="min-w-32 flex-1">
              <p className="font-medium">{transaction.category.name}</p>
              {details && <p className="text-sm break-words text-slate-600">{details}</p>}
            </div>
            <span className={transaction.kind === 'income' ? 'text-emerald-700' : 'text-rose-700'}>
              {transaction.kind === 'income' ? '+' : '−'}
              {formatMoney(transaction.amount)}
            </span>
            {renderAction?.(transaction)}
          </li>
        );
      })}
    </ul>
  );
}
