import { Wallet } from 'lucide-react';
import { CurrencySwitch } from '@/features/switch-currency';

export function Header({ isDemo }: { isDemo: boolean }) {
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
        <Wallet aria-hidden className="size-6" />
      </span>
      <div className="min-w-48 flex-1">
        <h1 className="text-2xl font-semibold">Finance Tracker</h1>
        <p className="text-sm text-slate-600">Daily spending, budgets and trends in one place.</p>
      </div>
      {isDemo && (
        <span className="rounded-full border border-teal-700 px-3 py-1 text-sm font-medium text-teal-700">
          Demo data
        </span>
      )}
      <CurrencySwitch />
    </header>
  );
}
