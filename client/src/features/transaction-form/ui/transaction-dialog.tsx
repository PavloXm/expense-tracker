'use client';

import { usePathname, useRouter } from 'next/navigation';
import type { Category } from '@/entities/category';
import type { Transaction } from '@/entities/transaction';
import { dayPath, ROUTES } from '@/shared/config/routes';
import { Modal } from '@/shared/ui/modal';
import { TransactionForm } from './transaction-form';

interface Props {
  categories: Category[];
  /** Початкова дата нової операції у форматі YYYY-MM-DD. */
  date: string;
  /** Операція, яку редагують. Без неї форма створює нову. */
  transaction?: Transaction;
  onClose: () => void;
}

export function TransactionDialog({ categories, date, transaction, onClose }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Modal title={transaction ? 'Edit transaction' : 'New transaction'} onClose={onClose}>
      <TransactionForm
        categories={categories}
        date={date}
        transaction={transaction}
        onCancel={onClose}
        onSaved={(savedDate) => {
          onClose();
          // У календарі одразу відкриваємо день, куди потрапив запис.
          if (pathname === ROUTES.transactions) {
            router.push(dayPath(savedDate), { scroll: false });
          }
        }}
      />
    </Modal>
  );
}
