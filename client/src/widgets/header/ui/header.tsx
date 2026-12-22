import type { Category } from '@/entities/category';
import { CurrencySwitch } from '@/features/switch-currency';
import { Navigation } from './navigation';

interface Props {
  isDemo: boolean;
  categories: Category[];
}

export function Header({ isDemo, categories }: Props) {
  return (
    <header>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <div className="flex items-baseline gap-3">
          <h1 className="font-display text-3xl font-extrabold">Finance Tracker</h1>
          {isDemo && <span className="text-sm text-muted">Demo data</span>}
        </div>
        <CurrencySwitch />
      </div>
      <Navigation categories={categories} />
    </header>
  );
}
