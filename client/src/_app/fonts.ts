import { Sofia_Sans, Sofia_Sans_Condensed } from 'next/font/google';

// Кирилиця потрібна для нотаток, а знак гривні міститься в cyrillic-ext.
const text = Sofia_Sans({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-text',
});
const condensed = Sofia_Sans_Condensed({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-condensed',
});

export const fontVariables = `${text.variable} ${condensed.variable}`;
