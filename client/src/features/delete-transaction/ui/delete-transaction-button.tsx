'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteTransaction, type Transaction } from '@/entities/transaction';

interface Props {
  transaction: Transaction;
  onDeleted: (transaction: Transaction) => void;
}

export function DeleteTransactionButton({ transaction, onDeleted }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      await deleteTransaction(transaction.id);
      onDeleted(transaction);
      router.refresh();
    } catch (cause) {
      console.error(cause);
      window.alert('Could not delete the transaction.');
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="py-1 text-sm text-slate-600 underline hover:text-rose-700 disabled:opacity-50"
    >
      Delete
    </button>
  );
}
