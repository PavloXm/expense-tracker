'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { createBrowserSupabase } from '@/shared/supabase/client';
import { Button } from '@/shared/ui/button';
import { controlClass, Field } from '@/shared/ui/field';

export function AuthForm() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const credentials = {
      email: String(form.get('email')),
      password: String(form.get('password')),
    };
    setPending(true);
    setMessage('');

    const { auth } = createBrowserSupabase();
    const { error } = await auth.signInWithPassword(credentials);

    setPending(false);
    if (error) {
      setMessage(error.message);
    } else {
      router.replace('/');
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required className={controlClass} />
      </Field>
      <Field label="Password">
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={controlClass}
        />
      </Field>
      <p role="status" className="text-sm text-slate-700">
        {message}
      </p>
      <Button type="submit" disabled={pending} className="w-full">
        Sign in
      </Button>
    </form>
  );
}
