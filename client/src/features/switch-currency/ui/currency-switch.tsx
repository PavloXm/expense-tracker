'use client';

import { BASE_CURRENCY, CURRENCIES } from '@/shared/currency/config';
import { useMoney } from '@/shared/currency/context';

const LABELS = { EUR: '€ EUR', UAH: '₴ UAH', USD: '$ USD' };

export function CurrencySwitch() {
  const { currency, rates, setCurrency } = useMoney();

  return (
    <div>
      <div
        role="group"
        aria-label="Currency"
        className="flex gap-4"
      >
        {CURRENCIES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === currency}
            disabled={option !== BASE_CURRENCY && !rates}
            onClick={() => setCurrency(option)}
            className={`py-1 text-sm disabled:opacity-50 ${
              option === currency
                ? 'font-bold underline decoration-2 underline-offset-4'
                : 'text-muted hover:text-ink'
            }`}
          >
            {LABELS[option]}
          </button>
        ))}
      </div>
      {!rates && <p className="text-sm text-muted">Exchange rates are unavailable.</p>}
    </div>
  );
}
