import { apiRequest } from '@/shared/api/http';
import type { MonthPage } from '../model/types';

export const getMonths = () => apiRequest<MonthPage[]>('/months');

export const createMonth = (month: string) =>
  apiRequest<{ month: string }>('/months', { method: 'POST', body: { month } });

export const deleteMonth = (month: string) =>
  apiRequest<void>(`/months/${month}`, { method: 'DELETE' });
