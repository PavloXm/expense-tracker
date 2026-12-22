import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/_app/styles/globals.css';

export const metadata: Metadata = {
  title: 'Finance Tracker',
  description: 'Track your income and expenses',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Розширення браузера (наприклад, LanguageTool) додають до <html> свої атрибути.
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
