'use client';

import Link from 'next/link';
import type { Budget } from '@/entities/budget';
import { CategoryIcon, type Category } from '@/entities/category';
import { ROUTES } from '@/shared/config/routes';
import { useMoney } from '@/shared/currency/context';
import { sumMoney } from '@/shared/lib/format';
import { formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';

interface Props {
  month: string;
  /** Категорії витрат у порядку показу. */
  categories: Category[];
  budgets: Budget[];
  /** Витрати місяця за id категорії. */
  spent: Record<string, number>;
}

export function BudgetOverview({ month, categories, budgets, spent }: Props) {
  const { formatMoney } = useMoney();
  const rows = categories.flatMap((category) => {
    const limit = budgets.find((budget) => budget.category_id === category.id)?.amount;
    if (limit === undefined) return [];
    const used = spent[category.id] ?? 0;
    return [{ category, limit, used, left: sumMoney([limit, -used]) }];
  });

  return (
    <Card title="Budget by category" description={formatMonth(month)}>
      {rows.length === 0 ? (
        <p>
          No limits yet. Set them in{' '}
          <Link href={ROUTES.settings} className="text-accent underline hover:text-ink">
            Settings
          </Link>
          .
        </p>
      ) : (
        <ul className="space-y-5">
          {rows.map(({ category, limit, used, left }) => (
            <li key={category.id} className="flex items-start gap-3">
              <CategoryIcon name={category.name} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap justify-between gap-x-4">
                  <span className="font-medium">{category.name}</span>
                  <span className={left < 0 ? 'font-bold text-alert' : ''}>
                    {left < 0 ? `${formatMoney(-left)} over` : `${formatMoney(left)} left`}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 bg-wash">
                  <div
                    className={`h-full ${left < 0 ? 'bg-alert' : 'bg-accent'}`}
                    style={{ width: `${Math.min(used / limit, 1) * 100}%` }}
                  />
                </div>
                <p className="mt-1 text-sm text-muted">
                  Spent {formatMoney(used)} of {formatMoney(limit)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
