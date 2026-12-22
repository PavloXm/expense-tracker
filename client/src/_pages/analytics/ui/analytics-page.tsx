import { getCategories } from '@/entities/category';
import { getMonthlyTotals } from '@/entities/statistics';
import { getTransactionExtremes, getTransactionSummary } from '@/entities/transaction';
import { currentMonth } from '@/shared/lib/month';
import { CategoryExpenses, Extremes } from '@/widgets/expense-charts';
import { BalanceSummary } from '@/widgets/summary-cards';

export async function AnalyticsPage() {
  const month = currentMonth();
  const [summary, categories, totals, allTime, extremes] = await Promise.all([
    getTransactionSummary(),
    getCategories(),
    getMonthlyTotals(month, 1),
    getTransactionExtremes(),
    getTransactionExtremes(month),
  ]);

  return (
    <>
      <BalanceSummary balance={summary.balance} />
      <div className="grid items-start gap-12 lg:grid-cols-2">
        <CategoryExpenses
          month={month}
          categories={categories.filter((category) => category.kind === 'expense')}
          initialTotals={{ [month]: totals }}
        />
        <Extremes month={month} allTime={allTime} initialExtremes={{ [month]: extremes }} />
      </div>
    </>
  );
}
