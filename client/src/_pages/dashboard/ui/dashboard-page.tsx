import { redirect } from 'next/navigation';
import { getCategories } from '@/entities/category';
import { getTransactions, getTransactionSummary, TransactionList } from '@/entities/transaction';
import { AddTransactionForm } from '@/features/add-transaction';
import { DeleteTransactionButton } from '@/features/delete-transaction';
import { getServerToken } from '@/shared/supabase/server';
import { Header } from '@/widgets/header';
import { SummaryCards } from '@/widgets/summary-cards';

export async function DashboardPage() {
  const token = await getServerToken();
  if (!token) redirect('/login');

  const [summary, transactions, categories] = await Promise.all([
    getTransactionSummary(token),
    getTransactions(token),
    getCategories(token),
  ]);

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Header />
      <SummaryCards summary={summary} />
      <div className="grid items-start gap-6 md:grid-cols-[18rem_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-4 font-semibold">Нова операція</h2>
          <AddTransactionForm categories={categories} />
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-2 font-semibold">Останні операції</h2>
          <TransactionList
            transactions={transactions}
            renderAction={({ id }) => <DeleteTransactionButton id={id} />}
          />
        </section>
      </div>
    </main>
  );
}
