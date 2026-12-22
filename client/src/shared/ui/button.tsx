import type { ComponentProps } from 'react';

const VARIANTS = {
  primary: 'bg-slate-900 text-white hover:bg-slate-700',
  secondary: 'border border-slate-300 bg-white hover:bg-slate-100',
};

interface Props extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS;
}

export function Button({ className = '', type = 'button', variant = 'primary', ...props }: Props) {
  return (
    <button
      type={type}
      className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
