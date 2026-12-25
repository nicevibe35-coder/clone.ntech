'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { initialActionState, type ActionState } from '@/lib/action-state';
import { Field, TextInput } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/Alert';

type FormAction = (prev: ActionState, formData: FormData) => Promise<ActionState>;

function useForm(action: FormAction) {
  return useActionState(action, initialActionState);
}

export function SignInForm({ action, next }: { action: FormAction; next: string }) {
  const [state, formAction, pending] = useForm(action);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <Field id="email" label="Email" error={errors.email}>
        <TextInput id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} />
      </Field>
      <Field id="password" label="Password" error={errors.password}>
        <TextInput id="password" name="password" type="password" autoComplete="current-password" required aria-invalid={Boolean(errors.password)} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</Button>
      <p className="text-sm">
        <Link href="/forgot-password" className="underline">Forgot your password?</Link>
      </p>
    </form>
  );
}

export function SignUpForm({ action }: { action: FormAction }) {
  const [state, formAction, pending] = useForm(action);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <Field id="displayName" label="Display name" error={errors.displayName}>
        <TextInput id="displayName" name="displayName" autoComplete="name" required maxLength={60} aria-invalid={Boolean(errors.displayName)} aria-describedby={errors.displayName ? 'displayName-error' : undefined} />
      </Field>
      <Field id="username" label="Username" hint="3 to 30 letters, numbers or underscores." error={errors.username}>
        <TextInput id="username" name="username" autoComplete="username" required maxLength={30} aria-invalid={Boolean(errors.username)} aria-describedby={['username-hint', errors.username ? 'username-error' : undefined].filter(Boolean).join(' ')} />
      </Field>
      <Field id="email" label="Email" error={errors.email}>
        <TextInput id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
      </Field>
      <Field id="password" label="Password" hint="At least 8 characters." error={errors.password}>
        <TextInput id="password" name="password" type="password" autoComplete="new-password" required minLength={8} aria-invalid={Boolean(errors.password)} aria-describedby={['password-hint', errors.password ? 'password-error' : undefined].filter(Boolean).join(' ')} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? 'Creating account…' : 'Create account'}</Button>
    </form>
  );
}

export function ForgotPasswordForm({ action }: { action: FormAction }) {
  const [state, formAction, pending] = useForm(action);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <Field id="email" label="Email" error={errors.email}>
        <TextInput id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? 'Sending…' : 'Send reset link'}</Button>
    </form>
  );
}

export function ResetPasswordForm({ action }: { action: FormAction }) {
  const [state, formAction, pending] = useForm(action);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <Field id="password" label="New password" hint="At least 8 characters." error={errors.password}>
        <TextInput id="password" name="password" type="password" autoComplete="new-password" required minLength={8} aria-invalid={Boolean(errors.password)} />
      </Field>
      <Field id="confirm" label="Confirm new password" error={errors.confirm}>
        <TextInput id="confirm" name="confirm" type="password" autoComplete="new-password" required aria-invalid={Boolean(errors.confirm)} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save new password'}</Button>
    </form>
  );
}
