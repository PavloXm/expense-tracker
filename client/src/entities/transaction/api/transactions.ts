import { apiRequest } from '@/shared/api/http';
import type { NewTransaction, Transaction, TransactionSummary } from '../model/types';

export const getTransactions = (token: string) =>
  apiRequest<Transaction[]>('/transactions', { token });

export const getTransactionSummary = (token: string) =>
  apiRequest<TransactionSummary>('/transactions/summary', { token });

export const createTransaction = (token: string, body: NewTransaction) =>
  apiRequest<Transaction>('/transactions', { token, method: 'POST', body });

export const deleteTransaction = (token: string, id: string) =>
  apiRequest<void>(`/transactions/${id}`, { token, method: 'DELETE' });
