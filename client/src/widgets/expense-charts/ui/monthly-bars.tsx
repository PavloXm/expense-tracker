'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AXIS_TICK, EXPENSE_COLOR, GRID_COLOR, INCOME_COLOR } from '@/shared/config/chart';
import { formatMoney, formatRoundMoney } from '@/shared/lib/format';
import { formatMonth, formatMonthShort } from '@/shared/lib/month';

export interface MonthTotals {
  month: string;
  income: number;
  expense: number;
}

export function MonthlyBars({ data }: { data: MonthTotals[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} barGap={2}>
        <CartesianGrid vertical={false} stroke={GRID_COLOR} />
        <XAxis dataKey="month" tickFormatter={formatMonthShort} tick={AXIS_TICK} tickLine={false} />
        <YAxis
          tickFormatter={formatRoundMoney}
          tick={AXIS_TICK}
          tickLine={false}
          axisLine={false}
          width={64}
        />
        <Tooltip
          cursor={{ fill: '#f1f5f9' }}
          labelFormatter={(month) => formatMonth(String(month))}
          formatter={(value) => formatMoney(Number(value))}
        />
        <Legend
          itemSorter={null}
          formatter={(name) => <span className="text-sm text-slate-600">{name}</span>}
        />
        <Bar
          dataKey="income"
          name="Income"
          fill={INCOME_COLOR}
          maxBarSize={24}
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        />
        <Bar
          dataKey="expense"
          name="Expenses"
          fill={EXPENSE_COLOR}
          maxBarSize={24}
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
