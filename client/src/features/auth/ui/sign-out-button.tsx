'use client';

import { useRouter } from 'next/navigation';
import { createBrowserSupabase } from '@/shared/supabase/client';
import { Button } from '@/shared/ui/button';

export function SignOutButton() {
  const router = useRouter();

  async function handleClick() {
    await createBrowserSupabase().auth.signOut({ scope: 'local' });
    router.replace('/login');
    router.refresh();
  }

  return <Button onClick={handleClick}>Sign out</Button>;
}
