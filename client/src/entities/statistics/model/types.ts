export interface CategoryTotal {
  category_id: string;
  total: number;
}

export interface MonthlyCategoryTotal extends CategoryTotal {
  month: string;
  kind: 'income' | 'expense';
}

export interface DailyTotal {
  day: string;
  total: number;
}
