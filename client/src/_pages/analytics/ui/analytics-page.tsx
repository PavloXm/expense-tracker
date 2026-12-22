import { getCategories } from '@/entities/category';
import { getDailyExpenses, getMonthlyTotals } from '@/entities/statistics';
import { getTransactions, MAX_PAGE_SIZE } from '@/entities/transaction';
import { addMonths, currentMonth } from '@/shared/lib/month';
import { CategoryExpenses, MonthComparison, MonthExtremes } from '@/widgets/expense-charts';

export async function AnalyticsPage() {
  const month = currentMonth();
  const previousMonth = addMonths(month, -1);
  const [categories, transactions, totals, days, previousDays] = await Promise.all([
    getCategories(),
    getTransactions({ month, limit: MAX_PAGE_SIZE }),
    getMonthlyTotals(month, 1),
    getDailyExpenses(month),
    getDailyExpenses(previousMonth),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="min-w-0 lg:col-span-2">
        <MonthExtremes month={month} initialTransactions={{ [month]: transactions }} />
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
