'use client';

import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useMoney } from '@/shared/currency/context';

export interface CategorySlice {
  name: string;
  value: number;
  fill: string;
}

export function CategoryPie({ slices, total }: { slices: CategorySlice[]; total: number }) {
  const { formatMoney } = useMoney();
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[2fr_3fr]">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={slices}
            dataKey="value"
            nameKey="name"
            innerRadius="55%"
            outerRadius="95%"
            startAngle={90}
            endAngle={-270}
            stroke="#ffffff"
            strokeWidth={2}
            isAnimationActive={false}
          />
          <Tooltip formatter={(value) => formatMoney(Number(value))} />
        </PieChart>
      </ResponsiveContainer>
      <ul className="space-y-2 text-sm">
        {slices.map((slice) => (
          <li key={slice.name} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-sm" style={{ background: slice.fill }} />
            <span className="min-w-0 flex-1">{slice.name}</span>
            <span className="tabular-nums whitespace-nowrap">{formatMoney(slice.value)}</span>
            <span className="w-10 text-right text-slate-600 tabular-nums">
              {Math.round((slice.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
