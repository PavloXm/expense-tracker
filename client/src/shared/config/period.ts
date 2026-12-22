import { formatDate } from '@/shared/lib/format';
import { formatMonth } from '@/shared/lib/month';

/**
 * Період записується рядком: місяць YYYY-MM, весь час або проміжок
 * YYYY-MM-DD..YYYY-MM-DD, обидва дні включно.
 */
export const ALL_TIME = 'all';

const SEPARATOR = '..';

export const rangePeriod = (from: string, to: string) => `${from}${SEPARATOR}${to}`;

export function parseRange(period: string) {
  const [from, to] = period.split(SEPARATOR);
  return to ? { from, to } : null;
}

export function formatPeriod(period: string) {
  if (period === ALL_TIME) return 'all time';
  const range = parseRange(period);
  return range ? `${formatDate(range.from)} – ${formatDate(range.to)}` : formatMonth(period);
}
