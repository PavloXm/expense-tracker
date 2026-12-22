'use client';

import Link, { useLinkStatus } from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import type { Category } from '@/entities/category';
import { AddTransactionButton } from '@/features/transaction-form';
import { ROUTES } from '@/shared/config/routes';
import { isDate } from '@/shared/lib/month';

const LINKS = [
  { href: ROUTES.overview, label: 'Overview' },
  { href: ROUTES.transactions, label: 'Transactions' },
  { href: ROUTES.analytics, label: 'Analytics' },
];

/** Блимає, доки сторінка завантажується. */
function LinkLabel({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return <span className={pending ? 'animate-pulse' : ''}>{label}</span>;
}

export function Navigation({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  // Якщо в календарі вибрано день, форма відкривається з його датою.
  const day = useSearchParams().get('day');

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 max-sm:border-0">
      <nav aria-label="Pages" className="flex gap-1 max-sm:w-full max-sm:border-b max-sm:border-slate-200">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className={`-mb-px border-b-2 px-3 py-3 text-sm font-medium ${
              pathname === href
                ? 'border-teal-700 text-teal-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <LinkLabel label={label} />
          </Link>
        ))}
      </nav>
      <AddTransactionButton
        categories={categories}
        date={isDate(day) ? day : undefined}
        className="max-sm:h-11 max-sm:w-full sm:mb-2"
      >
        + Add transaction
      </AddTransactionButton>
    </div>
  );
}
