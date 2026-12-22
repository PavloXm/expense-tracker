'use client';

import { Button } from '@/shared/ui/button';

export default function ErrorPage() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-8 text-center">
      <h1 className="text-xl font-semibold">Could not load your data</h1>
      <p className="text-slate-600">Check that the API server is running and try again.</p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </main>
  );
}
