'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { removeBudget, setBudget, type Budget } from '@/entities/budget';
import { CategoryIcon, type Category } from '@/entities/category';
import { BASE_CURRENCY, BASE_SYMBOL } from '@/shared/currency/config';
import { useMoney } from '@/shared/currency/context';
import { sumMoney } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';

interface Props {
  /** Категорії витрат. */
  categories: Category[];
  budgets: Budget[];
  /** Витрати поточного місяця за id категорії. */
  spent: Record<string, number>;
}

export function BudgetForm({ categories, budgets, spent }: Props) {
  const { currency, formatMoney } = useMoney();
  const router = useRouter();
  const [status, setStatus] = useState<'idle' | 'pending' | 'saved' | 'failed'>('idle');
  /** Введене користувачем за id категорії. Решта полів показує збережені ліміти. */
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const saved = new Map(budgets.map((budget) => [budget.category_id, budget.amount]));
  const valueOf = (id: string) => drafts[id] ?? String(saved.get(id) ?? '');
  const total = sumMoney(categories.map(({ id }) => Number(valueOf(id))));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('pending');
    try {
      await Promise.all(
        categories.map(({ id }) => {
          const amount = Number(valueOf(id));
          if (amount === (saved.get(id) ?? 0)) return;
          return amount > 0 ? setBudget(id, amount) : removeBudget(id);
        }),
      );
      setStatus('saved');
    } catch (cause) {
      console.error(cause);
      setStatus('failed');
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit}>
      <ul className="divide-y divide-line border-b border-line">
        {categories.map(({ id, name }) => {
          const amount = Number(valueOf(id));
          return (
            <li key={id}>
              <label className="flex items-center gap-3 py-2.5">
                <CategoryIcon name={name} />
                <span className="min-w-0 flex-1">
                  <span className="block break-words">{name}</span>
                  <span className="block text-sm text-muted">
                    Spent {formatMoney(spent[id] ?? 0)}
                  </span>
                </span>
                <span className="w-32 shrink-0">
                  <span className="flex h-11 items-center border border-muted px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
                    <span aria-hidden className="text-muted">
                      {BASE_SYMBOL}
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="9999999999.99"
                      step="0.01"
                      placeholder="No limit"
                      aria-label={`${name}, monthly limit in euros`}
                      value={valueOf(id)}
                      onChange={(event) => {
                        setDrafts({ ...drafts, [id]: event.target.value });
                        setStatus('idle');
                      }}
                      className="w-full min-w-0 [appearance:textfield] bg-transparent text-right font-display text-lg font-bold outline-none placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-muted [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </span>
                  {currency !== BASE_CURRENCY && amount > 0 && (
                    <span className="mt-1 block text-right text-sm text-muted">
                      ≈ {formatMoney(amount)}
                    </span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className="flex items-baseline justify-between gap-4 py-3 font-bold">
        Total per month
        <span className="font-display text-2xl">{formatMoney(total)}</span>
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={status === 'pending'} className="h-11 max-sm:w-full">
          Save limits
        </Button>
        {status === 'saved' && (
          <p role="status" className="text-sm text-accent">
            Limits saved.
          </p>
        )}
        {status === 'failed' && (
          <p role="alert" className="text-sm text-alert">
            Could not save all limits. Please try again.
          </p>
        )}
      </div>
    </form>
  );
}
