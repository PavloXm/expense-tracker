import Link from 'next/link';
import type { DailyTotal } from '@/entities/statistics';
import { dayPath } from '@/shared/config/routes';
import { useMoney } from '@/shared/currency/context';
import { formatDate } from '@/shared/lib/format';
import { addMonths, daysInMonth, firstWeekday, formatMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Межі в євро. */
const LEVELS = [
  { from: 200, className: 'bg-teal-700 text-white' },
  { from: 100, className: 'bg-teal-300' },
  { from: 0, className: 'bg-teal-100' },
];

const levelOf = (total: number) => LEVELS.find((level) => total >= level.from);

const navClass =
  'flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm hover:bg-slate-100';

interface Props {
  month: string;
  today: string;
  days: DailyTotal[];
  selectedDate: string;
  onSelect: (date: string) => void;
}

export function SpendingCalendar({ month, today, days, selectedDate, onSelect }: Props) {
  const { formatMoney, formatRoundMoney, formatShortMoney } = useMoney();
  const levelLabels: Record<number, string> = {
    0: `under ${formatRoundMoney(100)}`,
    100: `${formatRoundMoney(100)} to ${formatRoundMoney(200)}`,
    200: `${formatRoundMoney(200)} and over`,
  };
  /** Поточний місяць відкриваємо на сьогодні, інші на першому числі. */
  const monthPath = (target: string) =>
    dayPath(today.startsWith(target) ? today : `${target}-01`);
  const totals = new Map(days.map(({ day, total }) => [day, total]));
  const dates = Array.from(
    { length: daysInMonth(month) },
    (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`,
  );

  return (
    <Card
      title={formatMonth(month)}
      description="Choose a day to see its transactions"
      action={
        <nav aria-label="Month" className="flex gap-2">
          <Link
            href={monthPath(addMonths(month, -1))}
            scroll={false}
            aria-label="Previous month"
            className={navClass}
          >
            ‹
          </Link>
          {today.startsWith(month) ? (
            <button type="button" onClick={() => onSelect(today)} className={navClass}>
              Today
            </button>
          ) : (
            <Link href={dayPath(today)} scroll={false} className={navClass}>
              Today
            </Link>
          )}
          <Link
            href={monthPath(addMonths(month, 1))}
            scroll={false}
            aria-label="Next month"
            className={navClass}
          >
            ›
          </Link>
        </nav>
      }
    >
      <div aria-hidden className="grid grid-cols-7 gap-1 text-center text-xs text-slate-600">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <ol className="mt-1 grid grid-cols-7 gap-1">
        {dates.map((date, index) => {
          const total = totals.get(date);
          const isFuture = date > today;
          const emptyClass = isFuture ? 'bg-slate-50 text-slate-400' : 'bg-slate-100 text-slate-600';
          const status = total ? `: ${formatMoney(total)}` : isFuture ? '' : ': no spending';
          return (
            <li
              key={date}
              className="min-w-0"
              style={index === 0 ? { gridColumnStart: firstWeekday(month) + 1 } : undefined}
            >
              <button
                type="button"
                onClick={() => onSelect(date)}
                aria-pressed={date === selectedDate}
                aria-label={`${formatDate(date)}${status}`}
                aria-current={date === today ? 'date' : undefined}
                className={`flex h-14 w-full cursor-pointer flex-col justify-between rounded-md p-1 text-xs hover:brightness-95 sm:p-1.5 ${
                  total ? levelOf(total)?.className : emptyClass
                } ${date === selectedDate ? 'ring-2 ring-teal-700 ring-offset-2' : ''}`}
              >
                <span className={`self-start ${date === today ? 'font-bold underline underline-offset-2' : ''}`}>{index + 1}</span>
                {total !== undefined && (
                  <span className="self-end font-medium whitespace-nowrap">
                    {formatShortMoney(total)}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
        {[...LEVELS].reverse().map((level) => (
          <li key={level.from} className="flex items-center gap-2">
            <span className={`size-3 rounded-sm ${level.className}`} />
            {levelLabels[level.from]}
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
