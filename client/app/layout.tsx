import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/_app/styles/globals.css';

export const metadata: Metadata = {
  title: 'Фінансовий трекер',
  description: 'Облік доходів і витрат',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Розширення браузера (наприклад, LanguageTool) додають до <html> свої атрибути.
    <html lang="uk" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
