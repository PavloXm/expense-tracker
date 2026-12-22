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
import { AXIS_TICK, GRID_COLOR, MONTH_SHADES } from '@/shared/config/chart';
import { useMoney } from '@/shared/currency/context';
import { formatMonth } from '@/shared/lib/month';

/** Назва категорії та суми, ключами яких є місяці YYYY-MM. */
export type ComparisonRow = { category: string } & Record<string, string | number>;

export function ComparisonBars({ data, months }: { data: ComparisonRow[]; months: string[] }) {
  const { formatConverted, formatConvertedRound } = useMoney();
  return (
    <div className="overflow-x-auto">
      <div className="min-w-160">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} barGap={2} barCategoryGap="20%">
            <CartesianGrid vertical={false} stroke={GRID_COLOR} />
            <XAxis dataKey="category" tick={AXIS_TICK} tickLine={false} interval={0} />
            <YAxis
              tickFormatter={formatConvertedRound}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={64}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              itemSorter={() => 0}
              formatter={(value) => formatConverted(Number(value))}
            />
            <Legend
              itemSorter={null}
              formatter={(name) => <span className="text-sm text-slate-600">{name}</span>}
            />
            {months.map((month, index) => (
              <Bar
                key={month}
                dataKey={month}
                name={formatMonth(month)}
                fill={MONTH_SHADES[index]}
                maxBarSize={24}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
