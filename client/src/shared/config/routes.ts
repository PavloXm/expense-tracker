export const ROUTES = {
  overview: '/',
  transactions: '/transactions',
  analytics: '/analytics',
  settings: '/settings',
} as const;

/** Сторінка операцій із відкритим днем YYYY-MM-DD. */
export const dayPath = (day: string) => `${ROUTES.transactions}?day=${day}`;
