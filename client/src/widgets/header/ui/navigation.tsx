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
    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <nav aria-label="Pages" className="flex gap-6">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className={`border-b-3 py-2 ${
              pathname === href
                ? 'border-accent font-bold'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            <LinkLabel label={label} />
          </Link>
        ))}
      </nav>
      <AddTransactionButton
        categories={categories}
        date={isDate(day) ? day : undefined}
        className="max-sm:h-11 max-sm:w-full"
      >
        + Add transaction
      </AddTransactionButton>
    </div>
  );
}
