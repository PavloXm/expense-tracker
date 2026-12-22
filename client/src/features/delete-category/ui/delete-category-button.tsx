'use client';

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteCategory, type Category } from '@/entities/category';
import { Button } from '@/shared/ui/button';
import { Modal } from '@/shared/ui/modal';

export function DeleteCategoryButton({ category }: { category: Category }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'pending' | 'failed'>('idle');

  async function handleDelete() {
    setStatus('pending');
    try {
      await deleteCategory(category.id);
      setIsOpen(false);
      router.refresh();
    } catch (cause) {
      console.error(cause);
      setStatus('failed');
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStatus('idle');
          setIsOpen(true);
        }}
        aria-label={`Delete ${category.name}`}
        className="flex size-10 shrink-0 items-center justify-center text-muted hover:text-alert"
      >
        <Trash2 aria-hidden strokeWidth={1.75} className="size-4.5" />
      </button>
      {isOpen && (
        <Modal title={`Delete “${category.name}”?`} onClose={() => setIsOpen(false)}>
          <div className="space-y-4">
            <p>
              You will not be able to choose it for new transactions
              {category.kind === 'expense' && ', and its monthly limit is removed'}. Existing
              transactions and analytics stay as they are.
            </p>
            {status === 'failed' && (
              <p role="alert" className="text-sm text-alert">
                Could not delete the category. Please try again.
              </p>
            )}
            <div className="flex gap-3">
              <Button
                onClick={handleDelete}
                disabled={status === 'pending'}
                className="h-11 flex-1"
              >
                Delete category
              </Button>
              <Button variant="secondary" onClick={() => setIsOpen(false)} className="h-11">
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
