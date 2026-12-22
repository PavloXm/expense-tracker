import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { getCategories } from '@/entities/category';
import { getTransactions } from '@/entities/transaction';
import { getRates } from '@/shared/api/rates';
import { BASE_CURRENCY, CURRENCY_COOKIE, isCurrency } from '@/shared/currency/config';
import { CurrencyProvider } from '@/shared/currency/context';
import { Header } from '@/widgets/header';

/** Так починаються нотатки операцій із supabase/test-data.sql. */
const TEST_NOTE_PREFIX = '[test]';

export async function MainLayout({ children }: { children: ReactNode }) {
  const savedCurrency = (await cookies()).get(CURRENCY_COOKIE)?.value;
  const [categories, testTransactions, rates] = await Promise.all([
    getCategories(),
    getTransactions({ search: TEST_NOTE_PREFIX, limit: 1 }),
    // Без курсу сайт працює далі, лише в євро.
    getRates().catch((error: unknown) => {
      console.error(error);
      return null;
    }),
  ]);

  return (
    <CurrencyProvider
      initialCurrency={isCurrency(savedCurrency) ? savedCurrency : BASE_CURRENCY}
      rates={rates}
    >
      <div className="mx-auto max-w-6xl space-y-8 px-4 pt-5 pb-16 sm:px-8 sm:pt-8">
        <Header isDemo={testTransactions.length > 0} categories={categories} />
        <main className="space-y-12">{children}</main>
      </div>
    </CurrencyProvider>
  );
}
