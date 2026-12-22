interface Props {
  items: { label: string; value: string }[];
}

/** Два або три головні числа сторінки в один ряд. */
export function Headline({ items }: Props) {
  return (
    <dl
      className={`grid gap-x-12 gap-y-5 ${items.length === 3 ? 'lg:grid-cols-3' : 'sm:grid-cols-2'}`}
    >
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-muted">{label}</dt>
          <dd className="font-display text-5xl leading-tight font-extrabold text-accent xl:text-6xl">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
