'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { createCategory, type Category } from '@/entities/category';
import { Button } from '@/shared/ui/button';
import { controlClass, Field, Select } from '@/shared/ui/field';

type Status = { type: 'idle' | 'pending' } | { type: 'done' | 'failed'; text: string };

export function CreateCategoryForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ type: 'idle' });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get('name')).trim();
    const kind = form.get('kind') as Category['kind'];

    const isTaken = categories.some(
      (category) => category.kind === kind && category.name.toLowerCase() === name.toLowerCase(),
    );
    if (isTaken) {
      setStatus({ type: 'failed', text: `“${name}” already exists.` });
      return;
    }

    setStatus({ type: 'pending' });
    try {
      await createCategory({ name, kind });
      formElement.reset();
      setStatus({ type: 'done', text: `“${name}” added.` });
      router.refresh();
    } catch (cause) {
      console.error(cause);
      setStatus({ type: 'failed', text: 'Could not add the category. Please try again.' });
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-[1fr_auto] items-end gap-4 sm:grid-cols-[1fr_9rem_auto]">
        <div className="col-span-2 sm:col-span-1">
          <Field label="New category">
            <input
              name="name"
              required
              pattern=".*\S.*"
              title="Enter a name"
              maxLength={50}
              autoComplete="off"
              className={controlClass}
            />
          </Field>
        </div>
        <Field label="Type">
          <Select name="kind">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
        </Field>
        <Button type="submit" disabled={status.type === 'pending'} className="h-11">
          Add
        </Button>
      </div>
      <p
        role={status.type === 'failed' ? 'alert' : 'status'}
        className={`mt-2 min-h-5 text-sm ${status.type === 'failed' ? 'text-alert' : 'text-accent'}`}
      >
        {'text' in status && status.text}
      </p>
    </form>
  );
}
