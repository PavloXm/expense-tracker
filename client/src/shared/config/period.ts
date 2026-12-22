import { formatMonth } from '@/shared/lib/month';

/** Стоїть на місці місяця YYYY-MM, коли потрібні дані за весь час. */
export const ALL_TIME = 'all';

export const formatPeriod = (period: string) =>
  period === ALL_TIME ? 'all time' : formatMonth(period);
