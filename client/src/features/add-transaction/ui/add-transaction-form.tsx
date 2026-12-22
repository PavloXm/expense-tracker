'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { Category } from '@/entities/category';
import { createTransaction, type TransactionKind } from '@/entities/transaction';
import { CURRENCY_SYMBOL } from '@/shared/lib/format';
import { getBrowserToken } from '@/shared/supabase/client';
import { Button } from '@/shared/ui/button';
import { controlClass, Field } from '@/shared/ui/field';

// Дату ставимо в браузері: на сервері інший часовий пояс, тож день може відрізнятися.
function defaultDate(month: string) {
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const day = month === thisMonth ? String(now.getDate()).padStart(2, '0') : '01';
  return `${month}-${day}`;
}

interface Props {
  categories: Category[];
  /** Відкритий місяць у форматі YYYY-MM. */
  month: string;
}

export function AddTransactionForm({ categories, month }: Props) {
  const router = useRouter();
  const [kind, setKind] = useState<TransactionKind>('expense');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const occurredOn = String(form.get('occurred_on'));
    setPending(true);
    setError('');

    try {
      await createTransaction(await getBrowserToken(), {
        kind,
        amount: Number(form.get('amount')),
        category_id: String(form.get('category_id')),
        note: String(form.get('note')).trim() || undefined,
        occurred_on: occurredOn,
      });
      formElement.reset();
      setKind('expense');
      // Якщо операція належить іншому місяцю, відкриваємо його сторінку.
      const savedMonth = occurredOn.slice(0, 7);
      if (savedMonth !== month) router.push(`/?month=${savedMonth}`);
      router.refresh();
    } catch (cause) {
      console.error(cause);
      setError('Не вдалося зберегти операцію. Спробуйте ще раз.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Тип">
        <select
          value={kind}
          onChange={(event) => setKind(event.target.value as TransactionKind)}
          className={controlClass}
        >
          <option value="expense">Витрата</option>
          <option value="income">Дохід</option>
        </select>
      </Field>
      <Field label={`Сума, ${CURRENCY_SYMBOL}`}>
        <input
          name="amount"
          type="number"
          min="0.01"
          max="9999999999.99"
          step="0.01"
          required
          className={controlClass}
        />
      </Field>
      <Field label="Категорія">
        <select key={kind} name="category_id" required className={controlClass}>
          {categories
            .filter((category) => category.kind === kind)
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>
      </Field>
      <Field label="Дата">
        <input
          ref={(input) => {
            if (input) input.defaultValue = defaultDate(month);
          }}
          name="occurred_on"
          type="date"
          required
          className={controlClass}
        />
      </Field>
      <Field label="Нотатка">
        <input name="note" maxLength={200} className={controlClass} />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="w-full">
        Додати
      </Button>
    </form>
  );
}
