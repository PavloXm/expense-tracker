import type { ReactNode } from 'react';

interface Props {
  label: string;
  value: string;
  /** Додаткові пари <dt> і <dd> праворуч, загорнуті в <div>. */
  children?: ReactNode;
}

/** Зелена смуга з головним числом сторінки. */
export function Headline({ label, value, children }: Props) {
  return (
    <dl className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6 bg-accent px-5 py-6 text-white sm:px-8 sm:py-8">
      <div>
        <dt className="sm:text-lg">{label}</dt>
        <dd className="mt-1 font-display text-6xl leading-none font-extrabold tracking-tight sm:text-8xl">
          {value}
        </dd>
      </div>
      {children}
    </dl>
  );
}
