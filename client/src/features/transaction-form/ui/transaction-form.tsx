'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { createCategory, type Category } from '@/entities/category';
import {
  createTransaction,
  updateTransaction,
  type Transaction,
  type TransactionKind,
} from '@/entities/transaction';
import { BASE_CURRENCY, BASE_SYMBOL } from '@/shared/currency/config';
import { useMoney } from '@/shared/currency/context';
import { Button } from '@/shared/ui/button';
import { controlClass, Field, Select } from '@/shared/ui/field';

const NEW_CATEGORY = 'new';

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
  const { currency, formatMoney } = useMoney();
  const router = useRouter();
  const [kind, setKind] = useState<TransactionKind>(transaction?.kind ?? 'expense');
  const [amount, setAmount] = useState(transaction?.amount ?? 0);
  const [isNewCategory, setIsNewCategory] = useState(false);
  // Щойно створені категорії. Потрібні, якщо сама операція потім не збережеться.
  const [created, setCreated] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  /** Повертає id вибраної категорії, а нову спершу створює. */
  async function resolveCategory(form: FormData) {
    const selected = String(form.get('category_id'));
    if (selected !== NEW_CATEGORY) return selected;

    const name = String(form.get('category_name')).trim();
    const existing = [...categories, ...created].find(
      (category) =>
        category.kind === kind && category.name.toLowerCase() === name.toLowerCase(),
    );
    if (existing) return existing.id;

    const category = await createCategory({ name, kind });
    setCreated((current) => [...current, category]);
    return category.id;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    setError('');

    try {
      const input = {
        kind,
        amount: Number(form.get('amount')),
        category_id: await resolveCategory(form),
        note: String(form.get('note')).trim() || undefined,
        occurred_on: String(form.get('occurred_on') ?? date),
      };
      if (transaction) {
        await updateTransaction(transaction.id, input);
      } else {
        await createTransaction(input);
        formElement.reset();
        setKind('expense');
        setIsNewCategory(false);
        setAmount(0);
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
        <Select
          value={kind}
          onChange={(event) => {
            setKind(event.target.value as TransactionKind);
            setIsNewCategory(false);
          }}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </Select>
      </Field>
      <Field label={`Amount, ${BASE_SYMBOL}`}>
        <input
          name="amount"
          type="number"
          inputMode="decimal"
          min="0.01"
          max="9999999999.99"
          step="0.01"
          required
          defaultValue={transaction?.amount}
          onChange={(event) => setAmount(Number(event.target.value))}
          className={controlClass}
        />
        {currency !== BASE_CURRENCY && amount > 0 && (
          <span className="text-slate-600">≈ {formatMoney(amount)}</span>
        )}
      </Field>
      <div className="col-span-2 sm:col-span-1">
        <Field label="Category">
          <Select
            key={kind}
            name="category_id"
            required
            defaultValue={transaction?.kind === kind ? transaction.category.id : undefined}
            onChange={(event) => setIsNewCategory(event.target.value === NEW_CATEGORY)}
          >
            {categories
              .filter((category) => category.kind === kind)
              .map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            <option value={NEW_CATEGORY}>+ New category…</option>
          </Select>
        </Field>
        {isNewCategory && (
          <div className="mt-3">
            <Field label="New category name">
              <input
                name="category_name"
                autoFocus
                required
                pattern=".*\S.*"
                title="Enter a name"
                maxLength={50}
                className={controlClass}
              />
            </Field>
          </div>
        )}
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
