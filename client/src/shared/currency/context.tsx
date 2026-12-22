'use client';

import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { BASE_CURRENCY, CURRENCY_COOKIE, type Currency, type Rates } from './config';

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function createMoney(currency: Currency, rates: Rates | null) {
  const rate = currency === BASE_CURRENCY || !rates ? 1 : rates[currency];
  const format = (options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      ...options,
    });
  const exact = format();
  const round = format({ maximumFractionDigits: 0 });
  const compact = format({ notation: 'compact', maximumFractionDigits: 1 });
  const convert = (euros: number) => Math.round(euros * rate * 100) / 100;

  return {
    currency,
    rates,
    /** Переводить євро у вибрану валюту. */
    convert,
    formatMoney: (euros: number) => exact.format(convert(euros)),
    formatRoundMoney: (euros: number) => round.format(convert(euros)),
    /** Для вузьких місць: від тисячі скорочує до «1.5K». */
    formatShortMoney: (euros: number) => {
      const value = convert(euros);
      return (value < 1000 ? round : compact).format(value);
    },
    /** Для графіків, дані яких уже переведено. */
    formatConverted: (value: number) => exact.format(value),
    formatConvertedRound: (value: number) => round.format(value),
  };
}

type Money = ReturnType<typeof createMoney> & { setCurrency: (currency: Currency) => void };

const MoneyContext = createContext<Money | null>(null);

interface Props {
  initialCurrency: Currency;
  /** Немає, якщо курс не вдалося завантажити. Тоді доступний лише євро. */
  rates: Rates | null;
  children: ReactNode;
}

export function CurrencyProvider({ initialCurrency, rates, children }: Props) {
  const [currency, setCurrency] = useState(initialCurrency);
  const money = useMemo(
    () => ({
      ...createMoney(rates ? currency : BASE_CURRENCY, rates),
      setCurrency(next: Currency) {
        setCurrency(next);
        document.cookie = `${CURRENCY_COOKIE}=${next}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
      },
    }),
    [currency, rates],
  );
  return <MoneyContext value={money}>{children}</MoneyContext>;
}

export function useMoney() {
  const money = use(MoneyContext);
  if (!money) throw new Error('useMoney must be used inside CurrencyProvider');
  return money;
}
