import { getBudgets } from '@/entities/budget';
import { CategoryIcon, getCategories, type Category } from '@/entities/category';
import { getMonthlyTotals } from '@/entities/statistics';
import { CreateCategoryForm } from '@/features/create-category';
import { DeleteCategoryButton } from '@/features/delete-category';
import { BudgetForm } from '@/features/edit-budgets';
import { currentMonth, formatMonthName } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';

function CategoryList({ title, categories }: { title: string; categories: Category[] }) {
  return (
    <div className="min-w-0">
      <h3 className="font-bold">{title}</h3>
      <ul className="mt-1 divide-y divide-line">
        {categories.map((category) => (
          <li key={category.id} className="flex items-center gap-3 py-1">
            <CategoryIcon name={category.name} />
            <span className="min-w-0 flex-1 break-words">{category.name}</span>
            <DeleteCategoryButton
              category={category}
              others={categories.filter(({ id }) => id !== category.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function SettingsPage() {
  const month = currentMonth();
  const [categories, budgets, totals] = await Promise.all([
    getCategories(),
    getBudgets(),
    getMonthlyTotals(month, 1),
  ]);
  const expenseCategories = categories.filter((category) => category.kind === 'expense');

  return (
    <div className="grid items-start gap-12 lg:grid-cols-2">
      <Card title="Monthly limits" description={`Leave empty for no limit. Spending is for ${formatMonthName(month)}.`}>
        <BudgetForm
          categories={expenseCategories}
          budgets={budgets}
          spent={Object.fromEntries(totals.map((row) => [row.category_id, row.total]))}
        />
      </Card>
      <Card title="Categories" description="Used for new transactions, limits and charts">
        <CreateCategoryForm categories={categories} />
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <CategoryList title="Expenses" categories={expenseCategories} />
          <CategoryList
            title="Income"
            categories={categories.filter((category) => category.kind === 'income')}
          />
        </div>
      </Card>
    </div>
  );
}
