import { getBudgets } from '@/entities/budget';
import { getCategories } from '@/entities/category';
import { getDailyExpenses, getMonthlyTotals } from '@/entities/statistics';
import { getTransactions, getTransactionSummary } from '@/entities/transaction';
import { sumMoney } from '@/shared/lib/format';
import { addMonths, currentDate } from '@/shared/lib/month';
import { BudgetOverview } from '@/widgets/budget-overview';
import { RecentTransactions } from '@/widgets/recent-transactions';
import { getRecentExpenses, SummaryCards } from '@/widgets/summary-cards';

const RECENT_COUNT = 6;
/** Беремо із запасом, бо найновішими можуть бути операції з майбутньою датою. */
const RECENT_FETCH_COUNT = 50;

export async function OverviewPage() {
  const today = currentDate();
  const month = today.slice(0, 7);

  const [summary, categories, budgets, latest, totals, days, previousDays, olderDays] =
    await Promise.all([
      getTransactionSummary(),
      getCategories(),
      getBudgets(),
      getTransactions({ limit: RECENT_FETCH_COUNT }),
      getMonthlyTotals(month, 1),
      getDailyExpenses(month),
      getDailyExpenses(addMonths(month, -1)),
      getDailyExpenses(addMonths(month, -2)),
    ]);

  const income = sumMoney(totals.filter((row) => row.kind === 'income').map((row) => row.total));
  const spent = Object.fromEntries(totals.map((row) => [row.category_id, row.total]));
  const categoriesBySpending = categories
    .filter((category) => category.kind === 'expense')
    .sort((a, b) => (spent[b.id] ?? 0) - (spent[a.id] ?? 0));

  return (
    <>
      <SummaryCards
        balance={summary.balance}
        income={income}
        expense={sumMoney(days.map((day) => day.total))}
        // 60 днів завжди вміщуються в три місяці.
        recent={getRecentExpenses([...olderDays, ...previousDays, ...days], today)}
      />
      <div className="grid items-start gap-x-12 gap-y-12 lg:grid-cols-2">
        <BudgetOverview
          month={month}
          categories={categoriesBySpending}
          budgets={budgets}
          spent={spent}
        />
        <RecentTransactions
          transactions={latest
            .filter(({ occurred_on }) => occurred_on <= today)
            .slice(0, RECENT_COUNT)}
        />
      </div>
    </>
  );
}
