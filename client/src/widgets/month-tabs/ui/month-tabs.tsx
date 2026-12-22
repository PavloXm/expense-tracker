import Link from 'next/link';
import type { MonthPage } from '@/entities/month';
import { AddMonthForm } from '@/features/add-month';
import { RemoveMonthButton } from '@/features/remove-month';
import { addMonths, currentMonth, formatMonth, monthsUpTo } from '@/shared/lib/month';

interface Props {
  pages: MonthPage[];
  selected: string;
}

export function MonthTabs({ pages, selected }: Props) {
  const today = currentMonth();
  // Поточний місяць має сторінку завжди, навіть без операцій.
  const months = [...new Set([...pages.map((page) => page.month), today, selected])].sort();
  const selectedPage = pages.find((page) => page.month === selected);

  const options = monthsUpTo(addMonths(today, 12), 37).filter((month) => !months.includes(month));
  const defaultMonth = options.find((month) => month > months[months.length - 1]) ?? options[0];

  return (
    <div className="space-y-3">
      <nav aria-label="Months" className="flex flex-wrap gap-2">
        {months.map((month) => (
          <Link
            key={month}
            href={`/?month=${month}`}
            aria-current={month === selected ? 'page' : undefined}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              month === selected
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 bg-white hover:bg-slate-100'
            }`}
          >
            {formatMonth(month)}
          </Link>
        ))}
      </nav>
      <div className="flex flex-wrap items-center gap-4">
        {options.length > 0 && <AddMonthForm options={options} defaultMonth={defaultMonth} />}
        {selectedPage?.pinned && !selectedPage.has_data && <RemoveMonthButton month={selected} />}
      </div>
    </div>
  );
}
