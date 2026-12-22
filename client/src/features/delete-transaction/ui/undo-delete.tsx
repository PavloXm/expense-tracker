'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createTransaction, type Transaction } from '@/entities/transaction';
import { useMoney } from '@/shared/currency/context';

const VISIBLE_MS = 10_000;

interface Props {
  transaction: Transaction;
  /** Має бути сталою функцією, інакше таймер почнеться спочатку. */
  onClose: () => void;
}

export function UndoDelete({ transaction, onClose }: Props) {
  const { formatMoney } = useMoney();
  const router = useRouter();
  const [status, setStatus] = useState<'idle' | 'pending' | 'failed'>('idle');

  useEffect(() => {
    if (status !== 'idle') return;
    const timer = setTimeout(onClose, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [status, onClose]);

  async function handleUndo() {
    setStatus('pending');
    try {
      const { kind, amount, category, note, occurred_on } = transaction;
      await createTransaction({
        kind,
        amount,
        category_id: category.id,
        note: note ?? undefined,
        occurred_on,
      });
      onClose();
      router.refresh();
    } catch (cause) {
      console.error(cause);
      setStatus('failed');
    }
  }

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-md items-center gap-4 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
    >
      <span className="flex-1">
        {status === 'failed'
          ? 'Could not restore the transaction.'
          : `Deleted: ${transaction.category.name}, ${formatMoney(transaction.amount)}`}
      </span>
      <button
        type="button"
        onClick={handleUndo}
        disabled={status === 'pending'}
        className="font-semibold underline disabled:opacity-50"
      >
        {status === 'failed' ? 'Try again' : 'Undo'}
      </button>
      <button type="button" onClick={onClose} aria-label="Close" className="px-1 text-lg leading-none">
        ×
      </button>
    </div>
  );
}
