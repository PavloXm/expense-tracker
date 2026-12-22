import type { ReactNode } from 'react';
import { formatMoney } from '@/shared/lib/format';
import type { Transaction } from '../model/types';

interface Props {
  transactions: Transaction[];
  renderAction?: (transaction: Transaction) => ReactNode;
}

export function TransactionList({ transactions, renderAction }: Props) {
  if (transactions.length === 0) {
    return <p className="text-sm text-slate-500">No transactions on this day.</p>;
  }

  return (
    <ul className="divide-y divide-slate-200">
      {transactions.map((transaction) => (
        <li key={transaction.id} className="flex items-center gap-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-medium">{transaction.category.name}</p>
            {transaction.note && (
              <p className="text-sm break-words text-slate-500">{transaction.note}</p>
            )}
          </div>
          <span className={transaction.kind === 'income' ? 'text-emerald-700' : 'text-rose-700'}>
            {transaction.kind === 'income' ? '+' : '−'}
            {formatMoney(transaction.amount)}
          </span>
          {renderAction?.(transaction)}
        </li>
      ))}
    </ul>
  );
}
