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
  { from: 200, className: 'bg-accent text-white' },
  { from: 100, className: 'bg-accent-mid' },
  { from: 0, className: 'bg-accent-soft' },
];

const levelOf = (total: number) => LEVELS.find((level) => total >= level.from);

const navClass =
  'flex h-9 min-w-9 items-center justify-center border border-ink px-3 text-sm hover:bg-wash';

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
      <div aria-hidden className="grid grid-cols-7 gap-px text-xs text-muted">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <ol className="mt-1 grid grid-cols-7 gap-px">
        {dates.map((date, index) => {
          const total = totals.get(date);
          const isFuture = date > today;
          const emptyClass = isFuture
            ? 'text-muted ring-1 ring-wash ring-inset'
            : 'bg-wash text-muted';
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
                className={`flex h-14 w-full flex-col justify-between p-1 text-xs hover:brightness-95 sm:h-17 sm:p-2 ${
                  total ? levelOf(total)?.className : emptyClass
                } ${date === selectedDate ? 'relative z-1 outline-3 outline-ink' : ''}`}
              >
                <span className={`self-start ${date === today ? 'font-bold underline underline-offset-2' : ''}`}>{index + 1}</span>
                {total !== undefined && (
                  <span className="self-end font-display text-sm font-bold whitespace-nowrap sm:text-lg sm:leading-none">
                    {formatShortMoney(total)}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        {[...LEVELS].reverse().map((level) => (
          <li key={level.from} className="flex items-center gap-2">
            <span className={`size-3 ${level.className}`} />
            {levelLabels[level.from]}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="size-3 bg-wash ring-1 ring-line" />
          no spending
        </li>
      </ul>
    </Card>
  );
}
