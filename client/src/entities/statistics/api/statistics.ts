import { apiRequest } from '@/shared/api/http';
import type { DailyTotal, MonthlyCategoryTotal } from '../model/types';

export const getMonthlyTotals = (to: string, months: number) =>
  apiRequest<MonthlyCategoryTotal[]>(`/stats/monthly?to=${to}&months=${months}`);

export const getDailyExpenses = (month: string) =>
  apiRequest<DailyTotal[]>(`/stats/daily?month=${month}`);
