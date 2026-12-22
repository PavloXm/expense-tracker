'use client';

import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Відкрите, доки змонтоване. Фокус усередині й закриття на Esc забезпечує <dialog>. */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Закриваємо до видалення з DOM, щоб фокус повернувся на кнопку, яка відкрила вікно.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-lg border-2 border-ink bg-white p-5 text-ink backdrop:bg-ink/40"
    >
      <h2 id={titleId} className="mb-4 pr-10 font-display text-2xl font-bold">
        {title}
      </h2>
      {children}
      {/* Стоїть останньою, щоб фокус після відкриття потрапляв у перше поле. */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3 right-3 flex size-10 items-center justify-center text-2xl leading-none text-muted hover:bg-wash"
      >
        ×
      </button>
    </dialog>
  );
}
