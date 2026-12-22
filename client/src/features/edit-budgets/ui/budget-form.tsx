'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { removeBudget, setBudget, type Budget } from '@/entities/budget';
import type { Category } from '@/entities/category';
import { CURRENCY_SYMBOL } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { controlClass, Field } from '@/shared/ui/field';

interface Props {
  categories: Category[];
  budgets: Budget[];
  onClose: () => void;
}

export function BudgetForm({ categories, budgets, onClose }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const limits = new Map(budgets.map((budget) => [budget.category_id, budget.amount]));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      await Promise.all(
        categories.map(({ id }) => {
          const amount = Number(form.get(id));
          if (amount === (limits.get(id) ?? 0)) return;
          return amount > 0 ? setBudget(id, amount) : removeBudget(id);
        }),
      );
      onClose();
    } catch (cause) {
      console.error(cause);
      setError('Could not save all limits. Please try again.');
      setPending(false);
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-slate-600">
        Monthly limit, {CURRENCY_SYMBOL}. Leave a field empty for no limit.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Field key={category.id} label={category.name}>
            <input
              name={category.id}
              type="number"
              inputMode="decimal"
              min="0"
              max="9999999999.99"
              step="0.01"
              defaultValue={limits.get(category.id)}
              className={controlClass}
            />
          </Field>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" disabled={pending} className="h-11">
          Save limits
        </Button>
        <Button variant="secondary" onClick={onClose} className="h-11">
          Cancel
        </Button>
      </div>
    </form>
  );
}
