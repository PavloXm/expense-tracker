/** Головне число сторінки. Має стояти всередині <dl>. */
export function Headline({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="font-display text-6xl leading-none font-extrabold tracking-tight text-accent sm:text-8xl">
        {value}
      </dd>
    </div>
  );
}
