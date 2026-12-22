/** Усі суми в базі зберігаються в євро. */
export const BASE_CURRENCY = 'EUR';
export const BASE_SYMBOL = '€';

export const CURRENCIES = ['EUR', 'UAH', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Скільки одиниць валюти коштує один євро. */
export type Rates = Record<Exclude<Currency, typeof BASE_CURRENCY>, number>;

export const CURRENCY_COOKIE = 'currency';

export const isCurrency = (value: unknown): value is Currency =>
  CURRENCIES.some((currency) => currency === value);
