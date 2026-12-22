import { apiRequest } from '@/shared/api/http';
import type { CategoryTotal, DailyTotal, MonthlyCategoryTotal } from '../model/types';

export const getMonthlyTotals = (to: string, months: number) =>
  apiRequest<MonthlyCategoryTotal[]>(`/stats/monthly?to=${to}&months=${months}`);

/** Суми за весь час. */
export const getAllTimeTotals = () => apiRequest<CategoryTotal[]>('/stats/totals');

export const getDailyExpenses = (month: string) =>
  apiRequest<DailyTotal[]>(`/stats/daily?month=${month}`);
