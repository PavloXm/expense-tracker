import { env } from '@/shared/config/env';

interface RequestOptions {
  token: string;
  method?: 'GET' | 'POST' | 'DELETE';
  body?: unknown;
}

export async function apiRequest<T>(path: string, { token, method = 'GET', body }: RequestOptions) {
  const response = await fetch(`${env.apiUrl}/api${path}`, {
    method,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) throw new Error(`API ${method} ${path}: ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}
