import { useEffect, useState } from 'react';

/**
 * Дані вибраних місяців. `initial` приходить із сервера, решту завантажує `load`.
 * Коли сервер надсилає новий `initial` (після зміни операцій), решта теж оновлюється.
 * `load` має бути сталою функцією.
 */
export function useMonthData<T>(
  selected: string[],
  initial: Record<string, T>,
  load: (month: string) => Promise<T>,
) {
  const key = selected.join();
  const [loaded, setLoaded] = useState<Record<string, T>>({});
  const [failedKey, setFailedKey] = useState('');

  useEffect(() => {
    let isCurrent = true;
    const missing = key.split(',').filter((month) => !(month in initial));
    Promise.all(missing.map(async (month) => [month, await load(month)] as const)).then(
      (entries) => {
        if (!isCurrent) return;
        setLoaded((current) => ({ ...current, ...Object.fromEntries(entries) }));
        setFailedKey('');
      },
      (cause: unknown) => {
        console.error(cause);
        if (isCurrent) setFailedKey(key);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [key, initial, load]);

  const data: Record<string, T | undefined> = { ...loaded, ...initial };
  return { data, hasError: failedKey === key };
}
