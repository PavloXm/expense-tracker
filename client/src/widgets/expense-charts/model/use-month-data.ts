import { useEffect, useState } from 'react';

/**
 * Дані вибраного періоду. `initial` приходить із сервера, решту завантажує `load`.
 * Коли сервер надсилає новий `initial` (після зміни операцій), вибраний період теж оновлюється.
 * `load` має бути сталою функцією.
 */
export function useMonthData<T>(
  selected: string,
  initial: Record<string, T>,
  load: (period: string) => Promise<T>,
) {
  const [loaded, setLoaded] = useState<Record<string, T>>({});
  const [failed, setFailed] = useState('');

  useEffect(() => {
    if (selected in initial) return;
    let isCurrent = true;
    load(selected).then(
      (result) => {
        if (!isCurrent) return;
        setLoaded((current) => ({ ...current, [selected]: result }));
        setFailed('');
      },
      (cause: unknown) => {
        console.error(cause);
        if (isCurrent) setFailed(selected);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [selected, initial, load]);

  const data: Record<string, T | undefined> = { ...loaded, ...initial };
  return { data, hasError: failed === selected };
}
