import { apiRequest } from '@/shared/api/http';
import type { NewTransaction, Transaction, TransactionSummary } from '../model/types';

export const getTransactions = (month: string) =>
  apiRequest<Transaction[]>(`/transactions?month=${month}&limit=500`);

export const getTransactionSummary = () =>
  apiRequest<TransactionSummary>('/transactions/summary');

export const createTransaction = (body: NewTransaction) =>
  apiRequest<Transaction>('/transactions', { method: 'POST', body });

export const deleteTransaction = (id: string) =>
  apiRequest<void>(`/transactions/${id}`, { method: 'DELETE' });
