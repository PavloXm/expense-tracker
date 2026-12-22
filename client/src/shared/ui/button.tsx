import type { ComponentProps } from 'react';

const VARIANTS = {
  primary: 'bg-accent text-white hover:bg-ink',
  secondary: 'border border-ink bg-white hover:bg-wash',
};

interface Props extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS;
}

export function Button({ className = '', type = 'button', variant = 'primary', ...props }: Props) {
  return (
    <button
      type={type}
      className={`px-4 py-2 text-sm font-bold disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
