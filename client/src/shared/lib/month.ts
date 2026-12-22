/** Місяць усюди передається рядком YYYY-MM. */
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const longFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' });
const shortFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });

const toDate = (month: string) => new Date(`${month}-01T00:00:00Z`);

export const isMonth = (value: unknown): value is string =>
  typeof value === 'string' && MONTH_PATTERN.test(value);

/** Перевіряє, що рядок є справжньою датою YYYY-MM-DD. */
export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

/** Сьогоднішня дата у форматі YYYY-MM-DD. */
export const currentDate = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(new Date());

export const currentMonth = () => currentDate().slice(0, 7);

export function addMonths(month: string, count: number) {
  const date = toDate(month);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 7);
}

export function addDays(date: string, count: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + count);
  return result.toISOString().slice(0, 10);
}

/** Кілька місяців поспіль, останній з яких `month`. */
export const monthsUpTo = (month: string, count: number) =>
  Array.from({ length: count }, (_, index) => addMonths(month, index + 1 - count));

export function daysInMonth(month: string) {
  return new Date(Date.parse(`${addMonths(month, 1)}-01T00:00:00Z`) - 1).getUTCDate();
}

/** День тижня першого числа: 0 означає понеділок. */
export const firstWeekday = (month: string) => (toDate(month).getUTCDay() + 6) % 7;

export function formatMonth(month: string) {
  const name = longFormat.format(toDate(month));
  return `${name[0].toUpperCase()}${name.slice(1)} ${month.slice(0, 4)}`;
}

/** Лише назва місяця, без року. */
export const formatMonthName = (month: string) => longFormat.format(toDate(month));

export const formatMonthShort = (month: string) => shortFormat.format(toDate(month));
