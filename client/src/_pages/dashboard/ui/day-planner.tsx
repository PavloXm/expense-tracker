'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { CategoryIcon, type Category } from '@/entities/category';
import type { DailyTotal } from '@/entities/statistics';
import { TransactionList, type Transaction } from '@/entities/transaction';
import { DeleteTransactionButton, UndoDelete } from '@/features/delete-transaction';
import { TransactionForm } from '@/features/transaction-form';
import { useMoney } from '@/shared/currency/context';
import { formatDate } from '@/shared/lib/format';
import { isDate } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { SpendingCalendar } from '@/widgets/spending-calendar';

interface Props {
  month: string;
  today: string;
  /** День, вибраний, якщо в адресі його немає. */
  defaultDate: string;
  days: DailyTotal[];
  categories: Category[];
  /** Усі операції місяця. */
  transactions: Transaction[];
}

export function DayPlanner({ month, today, defaultDate, days, categories, transactions }: Props) {
  const { formatMoney } = useMoney();
  const router = useRouter();
  const requestedDate = useSearchParams().get('day');
  const date =
    isDate(requestedDate) && requestedDate.startsWith(month) ? requestedDate : defaultDate;

  const [editing, setEditing] = useState<Transaction | null>(null);
  const edited = editing?.occurred_on === date ? editing : null;
  const [deleted, setDeleted] = useState<Transaction | null>(null);
  const closeUndo = useCallback(() => setDeleted(null), []);
  const formRef = useRef<HTMLDivElement>(null);

  const spent = days.find(({ day }) => day === date)?.total ?? 0;

  function selectDate(next: string) {
    setEditing(null);
    // Дані місяця вже завантажено, тому міняємо лише адресу, без запиту до сервера.
    window.history.replaceState(null, '', `/?day=${next}`);
  }

  function startEditing(transaction: Transaction) {
    setEditing(transaction);
    formRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  return (
    <div className="space-y-6">
      <SpendingCalendar
        month={month}
        today={today}
        days={days}
        selectedDate={date}
        onSelect={selectDate}
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div ref={formRef} className="min-w-0 scroll-mt-4">
          <Card
            title={edited ? 'Edit transaction' : 'New transaction'}
            description={formatDate(date)}
          >
            <TransactionForm
              key={edited?.id ?? 'new'}
              categories={categories}
              date={date}
              transaction={edited ?? undefined}
              onSaved={(savedDate) => {
                setEditing(null);
                if (savedDate !== date) router.push(`/?day=${savedDate}`, { scroll: false });
              }}
              onCancel={edited ? () => setEditing(null) : undefined}
            />
          </Card>
        </div>
        <Card title={formatDate(date)} description={`Spent: ${formatMoney(spent)}`}>
          <TransactionList
            transactions={transactions.filter(({ occurred_on }) => occurred_on === date)}
            emptyText="No transactions on this day."
            renderIcon={({ category }) => <CategoryIcon name={category.name} />}
            renderAction={(transaction) => (
              <span className="flex gap-3">
                <button
                  type="button"
                  onClick={() => startEditing(transaction)}
                  className="py-1 text-sm text-teal-700 underline hover:text-teal-900"
                >
                  Edit
                </button>
                <DeleteTransactionButton
                  transaction={transaction}
                  onDeleted={(removed) => {
                    setDeleted(removed);
                    if (editing?.id === removed.id) setEditing(null);
                  }}
                />
              </span>
            )}
          />
        </Card>
      </div>
      {deleted && <UndoDelete key={deleted.id} transaction={deleted} onClose={closeUndo} />}
    </div>
  );
}
