'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteMonth } from '@/entities/month';
import { getBrowserToken } from '@/shared/supabase/client';

export function RemoveMonthButton({ month }: { month: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      await deleteMonth(await getBrowserToken(), month);
      router.push('/');
      router.refresh();
    } catch (cause) {
      console.error(cause);
      window.alert('Не вдалося прибрати сторінку.');
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="text-sm text-slate-600 underline hover:text-rose-700 disabled:opacity-50"
    >
      Прибрати порожню сторінку
    </button>
  );
}
