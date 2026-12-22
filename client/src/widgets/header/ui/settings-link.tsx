'use client';

import { Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ROUTES } from '@/shared/config/routes';

export function SettingsLink() {
  const isOpen = usePathname() === ROUTES.settings;
  return (
    <Link
      href={ROUTES.settings}
      aria-current={isOpen ? 'page' : undefined}
      className={`flex items-center gap-1.5 py-1 text-sm ${
        isOpen
          ? 'font-bold underline decoration-2 underline-offset-4'
          : 'text-muted hover:text-ink'
      }`}
    >
      <Settings aria-hidden strokeWidth={1.75} className="size-4.5" />
      Settings
    </Link>
  );
}
