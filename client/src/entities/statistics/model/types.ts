export interface MonthlyCategoryTotal {
  month: string;
  kind: 'income' | 'expense';
  category_id: string;
  total: number;
}

export interface DailyTotal {
  day: string;
  total: number;
}
