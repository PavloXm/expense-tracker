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
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl bg-white p-5 text-slate-900 shadow-xl backdrop:bg-slate-900/50"
    >
      <h2 id={titleId} className="mb-4 pr-10 text-lg font-semibold">
        {title}
      </h2>
      {children}
      {/* Стоїть останньою, щоб фокус після відкриття потрапляв у перше поле. */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-lg text-2xl leading-none text-slate-600 hover:bg-slate-100"
      >
        ×
      </button>
    </dialog>
  );
}
