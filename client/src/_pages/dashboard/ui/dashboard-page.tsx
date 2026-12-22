import { cookies } from 'next/headers';
import { getBudgets } from '@/entities/budget';
import { getCategories } from '@/entities/category';
import { getDailyExpenses, getMonthlyTotals } from '@/entities/statistics';
import { getTransactions, getTransactionSummary, MAX_PAGE_SIZE } from '@/entities/transaction';
import { getRates } from '@/shared/api/rates';
import { BASE_CURRENCY, CURRENCY_COOKIE, isCurrency } from '@/shared/currency/config';
import { CurrencyProvider } from '@/shared/currency/context';
import { sumMoney } from '@/shared/lib/format';
import { addDays, addMonths, currentDate, isDate, isMonth, monthsUpTo } from '@/shared/lib/month';
import { BudgetOverview } from '@/widgets/budget-overview';
import { CategoryComparison } from '@/widgets/category-comparison';
import { ExpenseCharts } from '@/widgets/expense-charts';
import { Header } from '@/widgets/header';
import { getRecentExpenses, SummaryCards } from '@/widgets/summary-cards';
import { TransactionSearch } from '@/widgets/transaction-search';
import { DayPlanner } from './day-planner';

const CHART_MONTHS = 6;
/** Так починаються нотатки операцій із supabase/test-data.sql. */
const TEST_NOTE_PREFIX = '[test]';

interface Props {
  searchParams: Promise<{ month?: string | string[]; day?: string | string[] }>;
}

export async function DashboardPage({ searchParams }: Props) {
  const { month: requestedMonth, day: requestedDay } = await searchParams;
  const today = currentDate();
  const defaultMonth = isDate(requestedDay) ? requestedDay.slice(0, 7) : today.slice(0, 7);
  const month = isMonth(requestedMonth) ? requestedMonth : defaultMonth;
  const previousMonth = addMonths(month, -1);

  const savedCurrency = (await cookies()).get(CURRENCY_COOKIE)?.value;

  const [
    summary,
    categories,
    budgets,
    transactions,
    totals,
    days,
    previousDays,
    olderDays,
    testTransactions,
    rates,
  ] = await Promise.all([
    getTransactionSummary(),
    getCategories(),
    getBudgets(),
    getTransactions({ month, limit: MAX_PAGE_SIZE }),
    getMonthlyTotals(month, CHART_MONTHS),
    getDailyExpenses(month),
    getDailyExpenses(previousMonth),
    getDailyExpenses(addMonths(month, -2)),
    getTransactions({ search: TEST_NOTE_PREFIX, limit: 1 }),
    // Без курсу сайт працює далі, лише в євро.
    getRates().catch((error: unknown) => {
      console.error(error);
      return null;
    }),
  ]);

  const monthEnd = addDays(`${addMonths(month, 1)}-01`, -1);
  // 60 днів завжди вміщуються в три місяці.
  const recent =
    month > today.slice(0, 7)
      ? null
      : getRecentExpenses(
          [...olderDays, ...previousDays, ...days],
          monthEnd < today ? monthEnd : today,
        );

  const monthTotals = totals.filter((row) => row.month === month);
  const income = sumMoney(
    monthTotals.filter((row) => row.kind === 'income').map((row) => row.total),
  );
  const spent = Object.fromEntries(monthTotals.map((row) => [row.category_id, row.total]));
  const expenseCategories = categories.filter((category) => category.kind === 'expense');
  const categoriesBySpending = expenseCategories.toSorted(
    (a, b) => (spent[b.id] ?? 0) - (spent[a.id] ?? 0),
  );

  return (
    <CurrencyProvider
      initialCurrency={isCurrency(savedCurrency) ? savedCurrency : BASE_CURRENCY}
      rates={rates}
    >
      <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
        <Header isDemo={testTransactions.length > 0} />
        <SummaryCards
          balance={summary.balance}
          income={income}
          expense={sumMoney(days.map((day) => day.total))}
          recent={recent}
          today={today}
        />
        <DayPlanner
          month={month}
          today={today}
          defaultDate={today.startsWith(month) ? today : `${month}-01`}
          days={days}
          categories={categories}
          transactions={transactions}
        />
        <BudgetOverview
          month={month}
          categories={categoriesBySpending}
          budgets={budgets}
          spent={spent}
        />
        <ExpenseCharts
          month={month}
          months={monthsUpTo(month, CHART_MONTHS)}
          categories={expenseCategories}
          totals={totals}
          days={days}
          previousDays={previousDays}
        />
        <CategoryComparison month={month} categories={categoriesBySpending} totals={totals} />
        <TransactionSearch categories={categories} />
      </main>
    </CurrencyProvider>
  );
}
