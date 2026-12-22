interface Props {
  items: { label: string; value: string }[];
}

/** Головні числа сторінки. Стоять над двома колонками розділів і вирівняні з ними. */
export function Headline({ items }: Props) {
  return (
    <dl className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-muted">{label}</dt>
          <dd className="font-display text-5xl leading-tight font-extrabold text-accent sm:text-6xl">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
