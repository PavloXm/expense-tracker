export const CURRENCY_SYMBOL = '€';

const currency = {
  style: 'currency',
  currency: 'EUR',
  currencyDisplay: 'narrowSymbol',
} as const;

const money = new Intl.NumberFormat('en-GB', currency);
const roundMoney = new Intl.NumberFormat('en-GB', {
  ...currency,
  maximumFractionDigits: 0,
});
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const dayMonth = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export const formatMoney = (amount: number) => money.format(amount);
export const formatRoundMoney = (amount: number) => roundMoney.format(amount);

/** Приймає дату без часу у форматі YYYY-MM-DD. */
export const formatDate = (isoDate: string) => date.format(new Date(isoDate));
export const formatDayMonth = (isoDate: string) => dayMonth.format(new Date(isoDate));

/** Додає суми в центах, щоб не накопичувати похибку дробових чисел. */
export const sumMoney = (amounts: number[]) =>
  amounts.reduce((total, amount) => total + Math.round(amount * 100), 0) / 100;
