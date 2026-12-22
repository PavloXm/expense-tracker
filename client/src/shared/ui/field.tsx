import type { ComponentProps, ReactNode } from 'react';

export const controlClass =
  'block h-11 w-full border border-muted bg-white px-3 text-base sm:text-sm';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 space-y-1 text-sm">
      <span className="text-muted">{label}</span>
      {children}
    </label>
  );
}

/** Стрілка намальована окремо: системна прилипає до правого краю. */
export function Select(props: ComponentProps<'select'>) {
  return (
    <span className="relative block">
      <select {...props} className={`${controlClass} appearance-none truncate pr-9`} />
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 fill-none stroke-muted stroke-2"
      >
        <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
