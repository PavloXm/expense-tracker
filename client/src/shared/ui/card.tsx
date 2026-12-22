import type { ReactNode } from 'react';

interface Props {
  title: string;
  description?: string;
  /** Кнопки праворуч від заголовка. */
  action?: ReactNode;
  children: ReactNode;
}

/** Розділ сторінки, відкреслений лінією зверху. */
export function Card({ title, description, action, children }: Props) {
  return (
    <section className="min-w-0 border-t-2 border-ink pt-3">
      <div className="flex min-h-10 items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl leading-tight font-bold">{title}</h2>
          {description && <p className="text-sm text-muted">{description}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
