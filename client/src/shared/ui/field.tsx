import type { ReactNode } from 'react';

export const controlClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="text-slate-600">{label}</span>
      {children}
    </label>
  );
}
