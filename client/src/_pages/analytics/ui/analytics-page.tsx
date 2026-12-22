import { getCategories } from '@/entities/category';
import { getDailyExpenses, getMonthlyTotals } from '@/entities/statistics';
import { getTransactionExtremes, getTransactionSummary } from '@/entities/transaction';
import { addMonths, currentMonth } from '@/shared/lib/month';
import { CategoryExpenses, Extremes, MonthComparison } from '@/widgets/expense-charts';
import { BalanceSummary } from '@/widgets/summary-cards';

export async function AnalyticsPage() {
  const month = currentMonth();
  const previousMonth = addMonths(month, -1);
  const [summary, categories, allTime, extremes, totals, days, previousDays] = await Promise.all([
    getTransactionSummary(),
    getCategories(),
    getTransactionExtremes(),
    getTransactionExtremes(month),
    getMonthlyTotals(month, 1),
    getDailyExpenses(month),
    getDailyExpenses(previousMonth),
  ]);

  return (
    <div className="grid items-start gap-12 lg:grid-cols-2">
      <div className="min-w-0 space-y-12 lg:col-span-2">
        <BalanceSummary balance={summary.balance} />
        <Extremes month={month} allTime={allTime} initialExtremes={{ [month]: extremes }} />
      </div>
      <CategoryExpenses
        month={month}
        categories={categories.filter((category) => category.kind === 'expense')}
        initialTotals={{ [month]: totals }}
      />
      <MonthComparison
        month={month}
        previousMonth={previousMonth}
        initialDays={{ [month]: days, [previousMonth]: previousDays }}
      />
    </div>
  );
}
