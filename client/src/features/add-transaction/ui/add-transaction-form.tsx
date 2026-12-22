'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { Category } from '@/entities/category';
import { createTransaction, type TransactionKind } from '@/entities/transaction';
import { CURRENCY_SYMBOL } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { controlClass, Field, Select } from '@/shared/ui/field';

interface Props {
  categories: Category[];
  /** День, до якого додається операція, у форматі YYYY-MM-DD. */
  date: string;
}

export function AddTransactionForm({ categories, date }: Props) {
  const router = useRouter();
  const [kind, setKind] = useState<TransactionKind>('expense');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    setError('');

    try {
      await createTransaction({
        kind,
        amount: Number(form.get('amount')),
        category_id: String(form.get('category_id')),
        note: String(form.get('note')).trim() || undefined,
        occurred_on: date,
      });
      formElement.reset();
      setKind('expense');
      router.refresh();
    } catch (cause) {
      console.error(cause);
      setError('Could not save the transaction. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
      <Field label="Type">
        <Select value={kind} onChange={(event) => setKind(event.target.value as TransactionKind)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </Select>
      </Field>
      <Field label={`Amount, ${CURRENCY_SYMBOL}`}>
        <input
          name="amount"
          type="number"
          inputMode="decimal"
          min="0.01"
          max="9999999999.99"
          step="0.01"
          required
          className={controlClass}
        />
      </Field>
      <Field label="Category">
        <Select key={kind} name="category_id" required>
          {categories
            .filter((category) => category.kind === kind)
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </Select>
      </Field>
      <Field label="Note">
        <input name="note" maxLength={200} className={controlClass} />
      </Field>
      {error && (
        <p role="alert" className="col-span-2 text-sm text-rose-700">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="col-span-2 h-11">
        Add
      </Button>
    </form>
  );
}
