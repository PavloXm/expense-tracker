export interface Category {
  id: string;
  name: string;
  kind: 'income' | 'expense';
  /** Видалена: є лише в старих операціях і статистиці. */
  is_archived: boolean;
}
