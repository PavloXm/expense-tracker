import { getCategories } from '@/entities/category';
import { getDailyExpenses, getMonthlyTotals } from '@/entities/statistics';
import { addMonths, currentMonth } from '@/shared/lib/month';
import { CategoryExpenses, MonthComparison } from '@/widgets/expense-charts';

export async function AnalyticsPage() {
  const month = currentMonth();
  const previousMonth = addMonths(month, -1);
  const [categories, totals, days, previousDays] = await Promise.all([
    getCategories(),
    getMonthlyTotals(month, 1),
    getDailyExpenses(month),
    getDailyExpenses(previousMonth),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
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
