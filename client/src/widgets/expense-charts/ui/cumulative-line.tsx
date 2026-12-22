'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ACCENT_COLOR, AXIS_TICK, GRID_COLOR, PREVIOUS_COLOR } from '@/shared/config/chart';
import { useMoney } from '@/shared/currency/context';

export interface CumulativePoint {
  day: number;
  current?: number;
  previous?: number;
}

interface Props {
  data: CumulativePoint[];
  currentName: string;
  previousName: string;
}

export function CumulativeLine({ data, currentName, previousName }: Props) {
  const { formatConverted, formatConvertedRound } = useMoney();
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ right: 12 }}>
        <CartesianGrid vertical={false} stroke={GRID_COLOR} />
        <XAxis dataKey="day" tick={AXIS_TICK} tickLine={false} minTickGap={16} />
        <YAxis
          tickFormatter={formatConvertedRound}
          tick={AXIS_TICK}
          tickLine={false}
          axisLine={false}
          width={64}
        />
        <Tooltip
          offset={16}
          contentStyle={{ padding: '6px 10px', fontSize: 12, borderRadius: 8 }}
          itemStyle={{ padding: 0 }}
          labelFormatter={(day) => `Day ${day}`}
          formatter={(value) => formatConverted(Number(value))}
        />
        <Legend
          itemSorter={null}
          formatter={(name) => <span className="text-sm text-slate-600">{name}</span>}
        />
        <Line
          dataKey="previous"
          name={previousName}
          stroke={PREVIOUS_COLOR}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
        <Line
          dataKey="current"
          name={currentName}
          stroke={ACCENT_COLOR}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
