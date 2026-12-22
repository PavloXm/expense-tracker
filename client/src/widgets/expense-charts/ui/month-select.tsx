import { ALL_TIME } from '@/shared/config/period';
import { currentMonth, formatMonthShort, monthsUpTo } from '@/shared/lib/month';
import { Field, Select } from '@/shared/ui/field';

const MONTHS_TO_CHOOSE = 24;

interface Props {
  label: string;
  value: string;
  onChange: (month: string) => void;
  /** Місяці, які мають бути у списку, навіть якщо вони поза звичайним діапазоном. */
  include: string[];
  disabledMonth?: string;
  /** Додає вибір ALL_TIME. */
  hasAllTime?: boolean;
}

export function MonthSelect({ label, value, onChange, include, disabledMonth, hasAllTime }: Props) {
  const latest = [currentMonth(), ...include].sort().at(-1)!;
  const options = [...new Set([...monthsUpTo(latest, MONTHS_TO_CHOOSE), ...include])]
    .sort()
    .reverse();

  return (
    <Field label={label}>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {hasAllTime && <option value={ALL_TIME}>All time</option>}
        {options.map((option) => (
          <option key={option} value={option} disabled={option === disabledMonth}>
            {formatMonthShort(option)} {option.slice(0, 4)}
          </option>
        ))}
      </Select>
    </Field>
  );
}
