import { apiRequest } from '@/shared/api/http';
import type { Budget } from '../model/types';

export const getBudgets = () => apiRequest<Budget[]>('/budgets');

export const setBudget = (categoryId: string, amount: number) =>
  apiRequest<Budget>(`/budgets/${categoryId}`, { method: 'PUT', body: { amount } });

export const removeBudget = (categoryId: string) =>
  apiRequest<void>(`/budgets/${categoryId}`, { method: 'DELETE' });
