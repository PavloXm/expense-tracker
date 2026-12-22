import type { DailyTotal } from '@/entities/statistics';
import { formatDate, formatMoney, formatRoundMoney } from '@/shared/lib/format';
import { daysInMonth, firstWeekday } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const LEVELS = [
  { from: 200, label: '€200 and over', className: 'bg-red-300' },
  { from: 100, label: '€100 to €200', className: 'bg-yellow-200' },
  { from: 0, label: 'under €100', className: 'bg-green-200' },
];

const levelOf = (total: number) => LEVELS.find((level) => total >= level.from);

interface Props {
  month: string;
  days: DailyTotal[];
}

export function SpendingCalendar({ month, days }: Props) {
  const totals = new Map(days.map(({ day, total }) => [day, total]));
  const dates = Array.from(
    { length: daysInMonth(month) },
    (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`,
  );

  return (
    <Card title="Spending calendar" description="Total spent each day">
      <div aria-hidden className="grid grid-cols-7 gap-1 text-center text-xs text-slate-600">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <ol className="mt-1 grid grid-cols-7 gap-1">
        {dates.map((date, index) => {
          const total = totals.get(date);
          return (
            <li
              key={date}
              title={`${formatDate(date)}: ${total ? formatMoney(total) : 'no spending'}`}
              style={index === 0 ? { gridColumnStart: firstWeekday(month) + 1 } : undefined}
              className={`flex h-14 min-w-0 flex-col justify-between rounded-md p-1 text-xs sm:p-1.5 ${
                total ? levelOf(total)?.className : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span>{index + 1}</span>
              {total !== undefined && (
                <span className="text-right font-medium whitespace-nowrap">
                  {formatRoundMoney(total)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
        {[...LEVELS].reverse().map((level) => (
          <li key={level.label} className="flex items-center gap-2">
            <span className={`size-3 rounded-sm ${level.className}`} />
            {level.label}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-slate-100 ring-1 ring-slate-300" />
          no spending
        </li>
      </ul>
    </Card>
  );
}
