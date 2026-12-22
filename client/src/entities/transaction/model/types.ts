export type TransactionKind = 'income' | 'expense';

export interface Transaction {
  id: string;
  kind: TransactionKind;
  amount: number;
  note: string | null;
  occurred_on: string;
  category: { id: string; name: string };
}

export interface NewTransaction {
  kind: TransactionKind;
  amount: number;
  category_id: string;
  note?: string;
  occurred_on: string;
}

export interface TransactionSummary {
  income: number;
  expense: number;
  balance: number;
}

interface Extremes {
  largest: Transaction | null;
  smallest: Transaction | null;
}

export type TransactionExtremes = Record<TransactionKind, Extremes>;

export interface TransactionFilter {
  month?: string;
  /** Частина нотатки. */
  search?: string;
  category_id?: string;
  limit?: number;
  offset?: number;
}
