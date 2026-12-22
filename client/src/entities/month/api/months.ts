import { apiRequest } from '@/shared/api/http';
import type { MonthPage } from '../model/types';

export const getMonths = (token: string) => apiRequest<MonthPage[]>('/months', { token });

export const createMonth = (token: string, month: string) =>
  apiRequest<{ month: string }>('/months', { token, method: 'POST', body: { month } });

export const deleteMonth = (token: string, month: string) =>
  apiRequest<void>(`/months/${month}`, { token, method: 'DELETE' });
