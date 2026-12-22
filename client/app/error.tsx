'use client';

import { Button } from '@/shared/ui/button';

export default function ErrorPage() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-8 text-center">
      <h1 className="text-xl font-semibold">Не вдалося завантажити дані</h1>
      <p className="text-slate-600">Перевірте, чи працює сервер API, і спробуйте ще раз.</p>
      <Button onClick={() => window.location.reload()}>Спробувати ще раз</Button>
    </main>
  );
}
