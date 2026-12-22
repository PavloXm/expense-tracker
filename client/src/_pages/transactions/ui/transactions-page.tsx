import { getCategories } from '@/entities/category';
import { getDailyExpenses } from '@/entities/statistics';
import { getTransactions, MAX_PAGE_SIZE } from '@/entities/transaction';
import { currentDate, isDate } from '@/shared/lib/month';
import { TransactionSearch } from '@/widgets/transaction-search';
import { DayPlanner } from './day-planner';

interface Props {
  searchParams: Promise<{ day?: string | string[] }>;
}

export async function TransactionsPage({ searchParams }: Props) {
  const { day } = await searchParams;
  const today = currentDate();
  const month = (isDate(day) ? day : today).slice(0, 7);

  const [categories, transactions, days] = await Promise.all([
    getCategories(),
    getTransactions({ month, limit: MAX_PAGE_SIZE }),
    getDailyExpenses(month),
  ]);

  return (
    <>
      <DayPlanner
        month={month}
        today={today}
        days={days}
        categories={categories}
        transactions={transactions}
      />
      <TransactionSearch categories={categories} />
    </>
  );
}
