'use client';

import { useState } from 'react';
import type { Budget } from '@/entities/budget';
import { CategoryIcon, type Category } from '@/entities/category';
import { BudgetForm } from '@/features/edit-budgets';
import { useMoney } from '@/shared/currency/context';
import { sumMoney } from '@/shared/lib/format';
import { formatMonth } from '@/shared/lib/month';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';

const NEAR_LIMIT = 0.8;

function barColor(share: number) {
  if (share > 1) return 'bg-red-600';
  return share >= NEAR_LIMIT ? 'bg-amber-500' : 'bg-teal-700';
}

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
  const [isEditing, setIsEditing] = useState(false);
  const rows = categories.flatMap((category) => {
    const limit = budgets.find((budget) => budget.category_id === category.id)?.amount;
    if (limit === undefined) return [];
    const used = spent[category.id] ?? 0;
    return [{ category, limit, used, left: sumMoney([limit, -used]) }];
  });

  return (
    <Card
      title="Budget by category"
      description={formatMonth(month)}
      action={
        !isEditing && (
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            {rows.length > 0 ? 'Edit limits' : 'Set limits'}
          </Button>
        )
      }
    >
      {isEditing ? (
        <BudgetForm categories={categories} budgets={budgets} onClose={() => setIsEditing(false)} />
      ) : rows.length === 0 ? (
        <p className="text-sm text-slate-600">
          No limits yet. Set a monthly limit to see how much is left.
        </p>
      ) : (
        <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {rows.map(({ category, limit, used, left }) => (
            <li key={category.id} className="flex items-center gap-3 text-sm">
              <CategoryIcon name={category.name} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap justify-between gap-x-4">
                  <span className="font-medium">{category.name}</span>
                  <span className={left < 0 ? 'font-medium text-red-700' : ''}>
                    {left < 0 ? `${formatMoney(-left)} over` : `${formatMoney(left)} left`}
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${barColor(used / limit)}`}
                    style={{ width: `${Math.min(used / limit, 1) * 100}%` }}
                  />
                </div>
                <p className="mt-1 text-slate-600">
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
