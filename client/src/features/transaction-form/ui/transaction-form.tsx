'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { Category } from '@/entities/category';
import {
  createTransaction,
  updateTransaction,
  type Transaction,
  type TransactionKind,
} from '@/entities/transaction';
import { CURRENCY_SYMBOL } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { controlClass, Field, Select } from '@/shared/ui/field';

interface Props {
  categories: Category[];
  /** День нової операції у форматі YYYY-MM-DD. */
  date: string;
  /** Операція, яку редагують. Без неї форма створює нову. */
  transaction?: Transaction;
  onSaved?: (date: string) => void;
  onCancel?: () => void;
}

export function TransactionForm({ categories, date, transaction, onSaved, onCancel }: Props) {
  const router = useRouter();
  const [kind, setKind] = useState<TransactionKind>(transaction?.kind ?? 'expense');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const input = {
      kind,
      amount: Number(form.get('amount')),
      category_id: String(form.get('category_id')),
      note: String(form.get('note')).trim() || undefined,
      occurred_on: String(form.get('occurred_on') ?? date),
    };
    setPending(true);
    setError('');

    try {
      if (transaction) {
        await updateTransaction(transaction.id, input);
      } else {
        await createTransaction(input);
        formElement.reset();
        setKind('expense');
      }
      onSaved?.(input.occurred_on);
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
          defaultValue={transaction?.amount}
          className={controlClass}
        />
      </Field>
      <div className="col-span-2 sm:col-span-1">
        <Field label="Category">
          <Select
            key={kind}
            name="category_id"
            required
            defaultValue={transaction?.kind === kind ? transaction.category.id : undefined}
          >
            {categories
              .filter((category) => category.kind === kind)
              .map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
          </Select>
        </Field>
      </div>
      <div className="col-span-2 sm:col-span-1">
        <Field label="Note">
          <input
            name="note"
            maxLength={200}
            defaultValue={transaction?.note ?? ''}
            className={controlClass}
          />
        </Field>
      </div>
      {transaction && (
        <div className="col-span-2">
          <Field label="Date">
            <input
              name="occurred_on"
              type="date"
              required
              defaultValue={transaction.occurred_on}
              className={controlClass}
            />
          </Field>
        </div>
      )}
      {error && (
        <p role="alert" className="col-span-2 text-sm text-rose-700">
          {error}
        </p>
      )}
      <div className="col-span-2 flex gap-3">
        <Button type="submit" disabled={pending} className="h-11 flex-1">
          {transaction ? 'Save' : 'Add'}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} className="h-11">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
