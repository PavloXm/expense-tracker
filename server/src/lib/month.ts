import { z } from 'zod';

/** Місяць у форматі YYYY-MM. */
export const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected YYYY-MM');

export function addMonths(month: string, count: number) {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 7);
}

/** Межі місяця для фільтра `>= from` і `< before`. */
export const monthRange = (month: string) => ({
  from: `${month}-01`,
  before: `${addMonths(month, 1)}-01`,
});
