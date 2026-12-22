import { redirect } from 'next/navigation';
import { getCategories } from '@/entities/category';
import { getMonths } from '@/entities/month';
import { getDailyExpenses, getMonthlyTotals } from '@/entities/statistics';
import { getTransactions, getTransactionSummary, TransactionList } from '@/entities/transaction';
import { AddTransactionForm } from '@/features/add-transaction';
import { DeleteTransactionButton } from '@/features/delete-transaction';
import { sumMoney } from '@/shared/lib/format';
import { addMonths, currentMonth, formatMonth, isMonth, monthsUpTo } from '@/shared/lib/month';
import { getServerToken } from '@/shared/supabase/server';
import { Card } from '@/shared/ui/card';
import { CategoryComparison } from '@/widgets/category-comparison';
import { ExpenseCharts } from '@/widgets/expense-charts';
import { Header } from '@/widgets/header';
import { MonthTabs } from '@/widgets/month-tabs';
import { SpendingCalendar } from '@/widgets/spending-calendar';
import { SummaryCards } from '@/widgets/summary-cards';

const CHART_MONTHS = 6;

interface Props {
  searchParams: Promise<{ month?: string | string[] }>;
}

export async function DashboardPage({ searchParams }: Props) {
  const token = await getServerToken();
  if (!token) redirect('/login');

  const { month: requestedMonth } = await searchParams;
  const month = isMonth(requestedMonth) ? requestedMonth : currentMonth();
  const previousMonth = addMonths(month, -1);

  const [summary, pages, categories, transactions, totals, days, previousDays] = await Promise.all([
    getTransactionSummary(token),
    getMonths(token),
    getCategories(token),
    getTransactions(token, month),
    getMonthlyTotals(token, month, CHART_MONTHS),
    getDailyExpenses(token, month),
    getDailyExpenses(token, previousMonth),
  ]);

  const expenseCategories = categories.filter((category) => category.kind === 'expense');
  const income = sumMoney(
    totals.filter((row) => row.month === month && row.kind === 'income').map((row) => row.total),
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <Header />
      <MonthTabs pages={pages} selected={month} />
      <SummaryCards
        balance={summary.balance}
        income={income}
        expense={sumMoney(days.map((day) => day.total))}
        previousExpense={sumMoney(previousDays.map((day) => day.total))}
        previousMonth={previousMonth}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
        <Card title="New transaction">
          <AddTransactionForm key={month} categories={categories} month={month} />
        </Card>
        <SpendingCalendar month={month} days={days} />
      </div>
      <Card title="Transactions" description={formatMonth(month)}>
        <div className="max-h-96 overflow-y-auto pr-2">
          <TransactionList
            transactions={transactions}
            renderAction={({ id }) => <DeleteTransactionButton id={id} />}
          />
        </div>
      </Card>
      <ExpenseCharts
        month={month}
        months={monthsUpTo(month, CHART_MONTHS)}
        categories={expenseCategories}
        totals={totals}
        days={days}
        previousDays={previousDays}
      />
      <CategoryComparison month={month} categories={expenseCategories} totals={totals} />
    </main>
  );
}
