import { getBudgets } from '@/entities/budget';
import { getCategories } from '@/entities/category';
import { getMonthlyTotals } from '@/entities/statistics';
import { getTransactions } from '@/entities/transaction';
import { sumMoney } from '@/shared/lib/format';
import { currentDate } from '@/shared/lib/month';
import { BudgetOverview } from '@/widgets/budget-overview';
import { MonthCategories } from '@/widgets/expense-charts';
import { RecentTransactions } from '@/widgets/recent-transactions';
import { MonthSummary } from '@/widgets/summary-cards';

const RECENT_COUNT = 6;
/** Беремо із запасом, бо найновішими можуть бути операції з майбутньою датою. */
const RECENT_FETCH_COUNT = 50;

export async function OverviewPage() {
  const today = currentDate();
  const month = today.slice(0, 7);

  const [categories, budgets, latest, totals] = await Promise.all([
    getCategories(),
    getBudgets(),
    getTransactions({ limit: RECENT_FETCH_COUNT }),
    getMonthlyTotals(month, 1),
  ]);

  const sumOf = (kind: 'income' | 'expense') =>
    sumMoney(totals.filter((row) => row.kind === kind).map((row) => row.total));
  const spent = Object.fromEntries(totals.map((row) => [row.category_id, row.total]));
  const expenseCategories = categories.filter((category) => category.kind === 'expense');

  return (
    <div className="grid items-start gap-12 lg:grid-cols-2">
      <MonthSummary month={month} income={sumOf('income')} expense={sumOf('expense')} />
      <MonthCategories month={month} categories={expenseCategories} totals={totals} />
      <BudgetOverview
        month={month}
        categories={expenseCategories.toSorted((a, b) => (spent[b.id] ?? 0) - (spent[a.id] ?? 0))}
        budgets={budgets}
        spent={spent}
      />
      <RecentTransactions
        transactions={latest
          .filter(({ occurred_on }) => occurred_on <= today)
          .slice(0, RECENT_COUNT)}
      />
    </div>
  );
}
