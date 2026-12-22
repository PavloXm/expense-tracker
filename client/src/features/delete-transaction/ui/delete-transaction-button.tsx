'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteTransaction } from '@/entities/transaction';
import { getBrowserToken } from '@/shared/supabase/client';

export function DeleteTransactionButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    if (!window.confirm('Delete this transaction?')) return;
    setPending(true);
    try {
      await deleteTransaction(await getBrowserToken(), id);
      router.refresh();
    } catch (cause) {
      console.error(cause);
      window.alert('Could not delete the transaction.');
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="text-sm text-slate-500 underline hover:text-rose-700 disabled:opacity-50"
    >
      Delete
    </button>
  );
}
