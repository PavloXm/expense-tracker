import { getCategories } from '@/entities/category';
import { getDailyExpenses, getMonthlyTotals } from '@/entities/statistics';
import { getTransactions, getTransactionSummary } from '@/entities/transaction';
import { sumMoney } from '@/shared/lib/format';
import { addMonths, currentDate, isMonth, monthsUpTo } from '@/shared/lib/month';
import { CategoryComparison } from '@/widgets/category-comparison';
import { ExpenseCharts } from '@/widgets/expense-charts';
import { Header } from '@/widgets/header';
import { SummaryCards } from '@/widgets/summary-cards';
import { DayPlanner } from './day-planner';

const CHART_MONTHS = 6;

interface Props {
  searchParams: Promise<{ month?: string | string[] }>;
}

export async function DashboardPage({ searchParams }: Props) {
  const { month: requestedMonth } = await searchParams;
  const today = currentDate();
  const month = isMonth(requestedMonth) ? requestedMonth : today.slice(0, 7);
  const previousMonth = addMonths(month, -1);

  const [summary, categories, transactions, totals, days, previousDays] = await Promise.all([
    getTransactionSummary(),
    getCategories(),
    getTransactions(month),
    getMonthlyTotals(month, CHART_MONTHS),
    getDailyExpenses(month),
    getDailyExpenses(previousMonth),
  ]);

  const expenseCategories = categories.filter((category) => category.kind === 'expense');
  const income = sumMoney(
    totals.filter((row) => row.month === month && row.kind === 'income').map((row) => row.total),
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <Header />
      <DayPlanner
        key={month}
        month={month}
        initialDate={month === today.slice(0, 7) ? today : `${month}-01`}
        days={days}
        categories={categories}
        transactions={transactions}
      />
      <SummaryCards
        balance={summary.balance}
        income={income}
        expense={sumMoney(days.map((day) => day.total))}
        previousExpense={sumMoney(previousDays.map((day) => day.total))}
        previousMonth={previousMonth}
      />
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
