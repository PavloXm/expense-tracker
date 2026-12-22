'use client';

import Link from 'next/link';
import { CategoryIcon } from '@/entities/category';
import { TransactionList, type Transaction } from '@/entities/transaction';
import { ROUTES } from '@/shared/config/routes';
import { Card } from '@/shared/ui/card';

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <Card
      title="Recent transactions"
      action={
        <Link
          href={ROUTES.transactions}
          className="py-1 text-sm text-teal-700 underline hover:text-teal-900"
        >
          See all
        </Link>
      }
    >
      <TransactionList
        transactions={transactions}
        emptyText="No transactions yet."
        showDate
        renderIcon={({ category }) => <CategoryIcon name={category.name} />}
      />
    </Card>
  );
}
