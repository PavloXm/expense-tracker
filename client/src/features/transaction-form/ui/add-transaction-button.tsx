'use client';

import { useState, type ComponentProps } from 'react';
import type { Category } from '@/entities/category';
import { currentDate } from '@/shared/lib/month';
import { Button } from '@/shared/ui/button';
import { TransactionDialog } from './transaction-dialog';

interface Props extends Omit<ComponentProps<typeof Button>, 'onClick'> {
  categories: Category[];
  /** Дата, підставлена у форму. Типово сьогодні. */
  date?: string;
}

export function AddTransactionButton({ categories, date, ...props }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button {...props} onClick={() => setIsOpen(true)} />
      {isOpen && (
        <TransactionDialog
          categories={categories}
          date={date ?? currentDate()}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
