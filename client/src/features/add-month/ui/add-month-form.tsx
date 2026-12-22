'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { createMonth } from '@/entities/month';
import { formatMonth } from '@/shared/lib/month';
import { getBrowserToken } from '@/shared/supabase/client';
import { Button } from '@/shared/ui/button';
import { controlClass } from '@/shared/ui/field';

interface Props {
  /** Місяці, для яких сторінки ще немає. */
  options: string[];
  defaultMonth: string;
}

export function AddMonthForm({ options, defaultMonth }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const month = String(new FormData(event.currentTarget).get('month'));
    setPending(true);
    setError('');
    try {
      await createMonth(await getBrowserToken(), month);
      router.push(`/?month=${month}`);
      router.refresh();
    } catch (cause) {
      console.error(cause);
      setError('Не вдалося додати сторінку.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
      <div className="w-44">
        <select
          key={defaultMonth}
          name="month"
          aria-label="Місяць нової сторінки"
          defaultValue={defaultMonth}
          className={controlClass}
        >
          {options.map((month) => (
            <option key={month} value={month}>
              {formatMonth(month)}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" disabled={pending}>
        + Додати місяць
      </Button>
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
    </form>
  );
}
