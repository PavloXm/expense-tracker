'use client';

import { useState } from 'react';
import type { Category } from '@/entities/category';
import { getCategoryTotals, getMonthlyTotals, type CategoryTotal } from '@/entities/statistics';
import { ALL_TIME, formatPeriod, parseRange, rangePeriod } from '@/shared/config/period';
import { useMoney } from '@/shared/currency/context';
import { addDays, addMonths, isMonth } from '@/shared/lib/month';
import { Card } from '@/shared/ui/card';
import { controlClass, Field } from '@/shared/ui/field';
import { getCategorySlices } from '../model/category-slices';
import { useMonthData } from '../model/use-month-data';
import { CategoryPie } from './category-pie';
import { MonthSelect } from './month-select';

const CUSTOM = 'custom';

const EXTRA_OPTIONS = [
  { value: ALL_TIME, label: 'All time' },
  { value: CUSTOM, label: 'Custom dates' },
];

function loadTotals(period: string): Promise<CategoryTotal[]> {
  return isMonth(period) ? getMonthlyTotals(period, 1) : getCategoryTotals(parseRange(period));
}

const NO_DATES = { from: '', to: '' };

const monthRange = (month: string) => ({
  from: `${month}-01`,
  to: addDays(`${addMonths(month, 1)}-01`, -1),
});

interface Props {
  month: string;
  /** Категорії витрат. */
  categories: Category[];
  initialTotals: Record<string, CategoryTotal[]>;
}

export function CategoryExpenses({ month, categories, initialTotals }: Props) {
  const { formatMoney } = useMoney();
  const [selected, setSelected] = useState(month);
  const [range, setRange] = useState(() => monthRange(month));

  const isCustom = selected === CUSTOM;
  const isValid = !isCustom || (range.from !== '' && range.to !== '' && range.from <= range.to);
  const period = !isCustom ? selected : isValid ? rangePeriod(range.from, range.to) : month;
  const { data, hasError } = useMonthData(period, initialTotals, loadTotals);

  const rows = isValid ? data[period] : undefined;
  const { slices, total } = getCategorySlices(categories, rows ?? []);

  function choose(next: string) {
    setSelected(next);
    if (isMonth(next)) setRange(monthRange(next));
    else if (next === ALL_TIME) setRange(NO_DATES);
    else if (!range.from) setRange(monthRange(month));
  }

  /** Зміна будь-якої дати перемикає період на власний проміжок. */
  function changeDates(next: typeof range) {
    setSelected(CUSTOM);
    // Після «All time» обидва поля порожні, тож другу дату підставляємо самі.
    if (selected === ALL_TIME) {
      const chosenMonth = monthRange((next.from || next.to).slice(0, 7));
      setRange({ from: next.from || chosenMonth.from, to: next.to || chosenMonth.to });
    } else {
      setRange(next);
    }
  }

  return (
    <Card
      title="Expenses by category"
      description={rows ? `Total: ${formatMoney(total)}` : 'Total: …'}
    >
      <div className="mb-4 space-y-4">
        <MonthSelect
          label="Period"
          value={selected}
          onChange={choose}
          include={[month]}
          extraOptions={EXTRA_OPTIONS}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field label="From">
            <input
              type="date"
              value={range.from}
              onChange={(event) => changeDates({ ...range, from: event.target.value })}
              className={controlClass}
            />
          </Field>
          <Field label="To">
            <input
              type="date"
              value={range.to}
              onChange={(event) => changeDates({ ...range, to: event.target.value })}
              className={controlClass}
            />
          </Field>
        </div>
      </div>
      {!isValid ? (
        <p role="alert" className="text-sm text-alert">
          Choose both dates. The first one cannot be later than the second.
        </p>
      ) : hasError ? (
        <p role="alert" className="text-sm text-alert">
          Could not load {formatPeriod(period)}. Please choose it again.
        </p>
      ) : !rows ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : slices.length > 0 ? (
        <CategoryPie slices={slices} total={total} />
      ) : (
        <p className="text-sm text-muted">No expenses in {formatPeriod(period)}.</p>
      )}
    </Card>
  );
}
