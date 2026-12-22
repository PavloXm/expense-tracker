'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { createBrowserSupabase } from '@/shared/supabase/client';
import { Button } from '@/shared/ui/button';
import { controlClass, Field } from '@/shared/ui/field';

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const isSignIn = mode === 'sign-in';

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
    const { data, error } = isSignIn
      ? await auth.signInWithPassword(credentials)
      : await auth.signUp({
          ...credentials,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });

    setPending(false);
    if (error) {
      setMessage(error.message);
    } else if (data.session) {
      router.replace('/');
      router.refresh();
    } else {
      setMessage('Check your email to confirm your account.');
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
          autoComplete={isSignIn ? 'current-password' : 'new-password'}
          minLength={isSignIn ? undefined : 8}
          required
          className={controlClass}
        />
      </Field>
      <p role="status" className="text-sm text-slate-700">
        {message}
      </p>
      <Button type="submit" disabled={pending} className="w-full">
        {isSignIn ? 'Sign in' : 'Sign up'}
      </Button>
      <button
        type="button"
        className="w-full text-sm text-slate-600 underline"
        onClick={() => {
          setMode(isSignIn ? 'sign-up' : 'sign-in');
          setMessage('');
        }}
      >
        {isSignIn ? 'Create an account' : 'I already have an account'}
      </button>
    </form>
  );
}
