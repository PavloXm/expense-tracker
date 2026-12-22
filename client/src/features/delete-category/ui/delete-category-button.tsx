'use client';

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { deleteCategory, type Category } from '@/entities/category';
import { Button } from '@/shared/ui/button';
import { Field, Select } from '@/shared/ui/field';
import { Modal } from '@/shared/ui/modal';

interface Props {
  category: Category;
  /** Інші категорії того самого типу, куди можна перенести операції. */
  others: Category[];
}

/** Загальна категорія підходить для перенесення найкраще. */
const findDefaultTarget = (categories: Category[]) =>
  categories.find(({ name }) => name.startsWith('Other')) ?? categories.at(0);

export function DeleteCategoryButton({ category, others }: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'pending' | 'failed'>('idle');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = new FormData(event.currentTarget).get('move_to');
    setStatus('pending');
    try {
      await deleteCategory(category.id, target ? String(target) : undefined);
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
          <form onSubmit={handleSubmit} className="space-y-4">
            {others.length > 0 ? (
              <>
                <p>
                  Your transactions stay. If this category has any, they move to the one you choose.
                  {category.kind === 'expense' && ' Its monthly limit is removed.'}
                </p>
                <Field label="Move transactions to">
                  <Select name="move_to" defaultValue={findDefaultTarget(others)?.id}>
                    {others.map(({ id, name }) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </Select>
                </Field>
              </>
            ) : (
              <p>
                This is the only category of its type, so it can be deleted only if it has no
                transactions.
              </p>
            )}
            {status === 'failed' && (
              <p role="alert" className="text-sm text-alert">
                Could not delete the category. Please try again.
              </p>
            )}
            <div className="flex gap-3">
              <Button type="submit" disabled={status === 'pending'} className="h-11 flex-1">
                Delete category
              </Button>
              <Button variant="secondary" onClick={() => setIsOpen(false)} className="h-11">
                Cancel
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
