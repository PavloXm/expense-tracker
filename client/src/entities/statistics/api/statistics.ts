import { apiRequest } from '@/shared/api/http';
import type { CategoryTotal, DailyTotal, MonthlyCategoryTotal } from '../model/types';

export const getMonthlyTotals = (to: string, months: number) =>
  apiRequest<MonthlyCategoryTotal[]>(`/stats/monthly?to=${to}&months=${months}`);

/** Без проміжку рахує за весь час. Обидва дні проміжку включно. */
export const getCategoryTotals = (range: { from: string; to: string } | null) =>
  apiRequest<CategoryTotal[]>(`/stats/totals${range ? `?from=${range.from}&to=${range.to}` : ''}`);

export const getDailyExpenses = (month: string) =>
  apiRequest<DailyTotal[]>(`/stats/daily?month=${month}`);
