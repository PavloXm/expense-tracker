import { AuthForm } from '@/features/auth';

export function LoginPage() {
  return (
    <main className="mx-auto max-w-sm space-y-6 px-4 py-16">
      <h1 className="text-2xl font-semibold">Finance Tracker</h1>
      <AuthForm />
    </main>
  );
}
