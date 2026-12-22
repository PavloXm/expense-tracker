import { SignOutButton } from '@/features/auth';

export function Header() {
  return (
    <header className="flex items-center justify-between">
      <h1 className="text-2xl font-semibold">Finance Tracker</h1>
      <SignOutButton />
    </header>
  );
}
