'use client';

import { BASE_CURRENCY, CURRENCIES } from '@/shared/currency/config';
import { useMoney } from '@/shared/currency/context';

const LABELS = { EUR: '€ EUR', UAH: '₴ UAH', USD: '$ USD' };

export function CurrencySwitch() {
  const { currency, rates, setCurrency, formatMoney } = useMoney();

  return (
    <div className="space-y-1">
      <div
        role="group"
        aria-label="Currency"
        className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5"
      >
        {CURRENCIES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === currency}
            disabled={option !== BASE_CURRENCY && !rates}
            onClick={() => setCurrency(option)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${
              option === currency ? 'bg-teal-700 text-white' : 'hover:bg-slate-100'
            }`}
          >
            {LABELS[option]}
          </button>
        ))}
      </div>
      {!rates && <p className="text-sm text-slate-600">Exchange rates are unavailable.</p>}
      {rates && currency !== BASE_CURRENCY && (
        <p className="text-sm text-slate-600">€1 = {formatMoney(1)}, NBU rate</p>
      )}
    </div>
  );
}
