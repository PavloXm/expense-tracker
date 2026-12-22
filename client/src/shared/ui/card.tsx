import type { ReactNode } from 'react';

interface Props {
  title: string;
  description?: string;
  /** Кнопки праворуч від заголовка. */
  action?: ReactNode;
  children: ReactNode;
}

export function Card({ title, description, action, children }: Props) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {description && <p className="text-sm text-slate-600">{description}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
