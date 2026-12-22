import { apiRequest } from '@/shared/api/http';
import type { DailyTotal, MonthlyCategoryTotal } from '../model/types';

export const getMonthlyTotals = (token: string, to: string, months: number) =>
  apiRequest<MonthlyCategoryTotal[]>(`/stats/monthly?to=${to}&months=${months}`, { token });

export const getDailyExpenses = (token: string, month: string) =>
  apiRequest<DailyTotal[]>(`/stats/daily?month=${month}`, { token });
