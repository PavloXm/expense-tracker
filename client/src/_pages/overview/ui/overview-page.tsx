import { getBudgets } from '@/entities/budget';
import { getCategories } from '@/entities/category';
import { getMonthlyTotals } from '@/entities/statistics';
import { sumMoney } from '@/shared/lib/format';
import { currentMonth } from '@/shared/lib/month';
import { BudgetOverview } from '@/widgets/budget-overview';
import { MonthCategories } from '@/widgets/expense-charts';
import { MonthSummary } from '@/widgets/summary-cards';

export async function OverviewPage() {
  const month = currentMonth();

  const [categories, budgets, totals] = await Promise.all([
    getCategories(),
    getBudgets(),
    getMonthlyTotals(month, 1),
  ]);

  const sumOf = (kind: 'income' | 'expense') =>
    sumMoney(totals.filter((row) => row.kind === kind).map((row) => row.total));
  const spent = Object.fromEntries(totals.map((row) => [row.category_id, row.total]));
  const expenseCategories = categories.filter((category) => category.kind === 'expense');

  return (
    <>
      <MonthSummary month={month} income={sumOf('income')} expense={sumOf('expense')} />
      <div className="grid items-start gap-12 lg:grid-cols-2">
        <MonthCategories month={month} categories={expenseCategories} totals={totals} />
        <BudgetOverview
          month={month}
          categories={expenseCategories
            .filter((category) => !category.is_archived)
            .sort((a, b) => (spent[b.id] ?? 0) - (spent[a.id] ?? 0))}
          budgets={budgets}
          spent={spent}
        />
      </div>
    </>
  );
}
