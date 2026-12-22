import { apiRequest } from '@/shared/api/http';
import type {
  NewTransaction,
  Transaction,
  TransactionExtremes,
  TransactionFilter,
  TransactionSummary,
} from '../model/types';

/** Найбільше операцій, які API віддає за один запит. */
export const MAX_PAGE_SIZE = 500;

export function getTransactions(filter: TransactionFilter) {
  const params = new URLSearchParams();
  Object.entries(filter).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value));
  });
  return apiRequest<Transaction[]>(`/transactions?${params}`);
}

export const getTransactionSummary = () =>
  apiRequest<TransactionSummary>('/transactions/summary');

/** Без місяця шукає за весь час. */
export const getTransactionExtremes = (month?: string) =>
  apiRequest<TransactionExtremes>(`/transactions/extremes${month ? `?month=${month}` : ''}`);

export const createTransaction = (body: NewTransaction) =>
  apiRequest<Transaction>('/transactions', { method: 'POST', body });

export const updateTransaction = (id: string, body: NewTransaction) =>
  apiRequest<Transaction>(`/transactions/${id}`, { method: 'PUT', body });

export const deleteTransaction = (id: string) =>
  apiRequest<void>(`/transactions/${id}`, { method: 'DELETE' });
