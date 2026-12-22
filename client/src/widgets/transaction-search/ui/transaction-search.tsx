'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { CategoryIcon, type Category } from '@/entities/category';
import {
  getTransactions,
  MAX_PAGE_SIZE,
  TransactionList,
  type Transaction,
  type TransactionFilter,
} from '@/entities/transaction';
import { downloadCsv } from '@/shared/lib/csv';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { controlClass, Field, Select } from '@/shared/ui/field';

const PAGE_SIZE = 20;

async function getAllTransactions(filter: TransactionFilter) {
  const all: Transaction[] = [];
  let page: Transaction[];
  do {
    page = await getTransactions({ ...filter, limit: MAX_PAGE_SIZE, offset: all.length });
    all.push(...page);
  } while (page.length === MAX_PAGE_SIZE);
  return all;
}

interface Results {
  filter: TransactionFilter;
  transactions: Transaction[];
  hasMore: boolean;
}

export function TransactionSearch({ categories }: { categories: Category[] }) {
  const [results, setResults] = useState<Results | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>) {
    setPending(true);
    setError('');
    try {
      await action();
    } catch (cause) {
      console.error(cause);
      setError('Could not load transactions. Please try again.');
    } finally {
      setPending(false);
    }
  }

  async function loadPage(filter: TransactionFilter, loaded: Transaction[]) {
    const page = await getTransactions({ ...filter, limit: PAGE_SIZE, offset: loaded.length });
    setResults({
      filter,
      transactions: [...loaded, ...page],
      hasMore: page.length === PAGE_SIZE,
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const filter = {
      search: String(form.get('search')).trim(),
      category_id: String(form.get('category_id')),
    };
    const isExport =
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'export';

    void run(async () => {
      if (!isExport) return loadPage(filter, []);
      const transactions = await getAllTransactions(filter);
      downloadCsv('transactions.csv', [
        ['Date', 'Type', 'Category', 'Amount, EUR', 'Note'],
        ...transactions.map((item) => [
          item.occurred_on,
          item.kind,
          item.category.name,
          item.amount,
          item.note ?? '',
        ]),
      ]);
    });
  }

  return (
    <Card title="Search and export" description="Looks through all months">
      <form
        onSubmit={handleSubmit}
        className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]"
      >
        <Field label="Note contains">
          <input name="search" type="search" maxLength={200} className={controlClass} />
        </Field>
        <Field label="Category">
          <Select name="category_id">
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="flex gap-3 sm:col-span-2 lg:col-span-1">
          <Button type="submit" disabled={pending} className="h-11 flex-1">
            Search
          </Button>
          <Button
            type="submit"
            value="export"
            variant="secondary"
            disabled={pending}
            className="h-11 flex-1 whitespace-nowrap"
          >
            Export CSV
          </Button>
        </div>
      </form>
      {error && (
        <p role="alert" className="mt-4 text-sm text-rose-700">
          {error}
        </p>
      )}
      {results && (
        <div className="mt-4">
          <TransactionList
            transactions={results.transactions}
            emptyText="Nothing found."
            showDate
            renderIcon={({ category }) => <CategoryIcon name={category.name} />}
            renderAction={({ occurred_on }) => (
              <Link href={`/?day=${occurred_on}`} className="py-1 text-sm text-teal-700 underline hover:text-teal-900">
                Open day
              </Link>
            )}
          />
          {results.hasMore && (
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() => run(() => loadPage(results.filter, results.transactions))}
              className="mt-2"
            >
              Show more
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
