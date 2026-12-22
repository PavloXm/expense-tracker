'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { CategoryIcon, type Category } from '@/entities/category';
import type { DailyTotal } from '@/entities/statistics';
import { TransactionList, type Transaction } from '@/entities/transaction';
import { DeleteTransactionButton, UndoDelete } from '@/features/delete-transaction';
import { AddTransactionButton, TransactionDialog } from '@/features/transaction-form';
import { dayPath } from '@/shared/config/routes';
import { useMoney } from '@/shared/currency/context';
import { formatDate } from '@/shared/lib/format';
import { isDate } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { SpendingCalendar } from '@/widgets/spending-calendar';

interface Props {
  month: string;
  today: string;
  days: DailyTotal[];
  categories: Category[];
  /** Усі операції місяця. */
  transactions: Transaction[];
}

export function DayPlanner({ month, today, days, categories, transactions }: Props) {
  const { formatMoney } = useMoney();
  const requestedDate = useSearchParams().get('day');
  const date = isDate(requestedDate) ? requestedDate : today;

  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleted, setDeleted] = useState<Transaction | null>(null);
  const closeUndo = useCallback(() => setDeleted(null), []);

  const spent = days.find(({ day }) => day === date)?.total ?? 0;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <SpendingCalendar
        month={month}
        today={today}
        days={days}
        selectedDate={date}
        // Дані місяця вже завантажено, тому міняємо лише адресу, без запиту до сервера.
        onSelect={(next) => window.history.replaceState(null, '', dayPath(next))}
      />
      <Card
        title={formatDate(date)}
        description={`Spent: ${formatMoney(spent)}`}
        action={
          <AddTransactionButton
            variant="secondary"
            categories={categories}
            date={date}
            aria-label={`Add on ${formatDate(date)}`}
          >
            + Add
          </AddTransactionButton>
        }
      >
        <TransactionList
          transactions={transactions.filter(({ occurred_on }) => occurred_on === date)}
          emptyText="No transactions on this day."
          renderIcon={({ category }) => <CategoryIcon name={category.name} />}
          renderAction={(transaction) => (
            <span className="flex gap-3">
              <button
                type="button"
                onClick={() => setEditing(transaction)}
                className="py-1 text-sm text-teal-700 underline hover:text-teal-900"
              >
                Edit
              </button>
              <DeleteTransactionButton transaction={transaction} onDeleted={setDeleted} />
            </span>
          )}
        />
      </Card>
      {editing && (
        <TransactionDialog
          categories={categories}
          date={editing.occurred_on}
          transaction={editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleted && <UndoDelete key={deleted.id} transaction={deleted} onClose={closeUndo} />}
    </div>
  );
}
