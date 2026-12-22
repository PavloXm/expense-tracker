'use client';

import { useState } from 'react';
import type { Category } from '@/entities/category';
import type { DailyTotal } from '@/entities/statistics';
import { TransactionList, type Transaction } from '@/entities/transaction';
import { AddTransactionForm } from '@/features/add-transaction';
import { DeleteTransactionButton } from '@/features/delete-transaction';
import { formatDate, formatMoney } from '@/shared/lib/format';
import { Card } from '@/shared/ui/card';
import { SpendingCalendar } from '@/widgets/spending-calendar';

interface Props {
  month: string;
  initialDate: string;
  days: DailyTotal[];
  categories: Category[];
  /** Усі операції місяця. */
  transactions: Transaction[];
}

export function DayPlanner({ month, initialDate, days, categories, transactions }: Props) {
  const [date, setDate] = useState(initialDate);
  const spent = days.find(({ day }) => day === date)?.total ?? 0;

  return (
    <div className="space-y-6">
      <SpendingCalendar month={month} days={days} selectedDate={date} onSelect={setDate} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title="New transaction" description={formatDate(date)}>
          <AddTransactionForm categories={categories} date={date} />
        </Card>
        <Card title={formatDate(date)} description={`Spent: ${formatMoney(spent)}`}>
          <TransactionList
            transactions={transactions.filter(({ occurred_on }) => occurred_on === date)}
            renderAction={({ id }) => <DeleteTransactionButton id={id} />}
          />
        </Card>
      </div>
    </div>
  );
}
