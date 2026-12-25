'use client';
import { useActionState } from 'react';
import { createProjectAction } from '../actions';
import { initialActionState } from '@/lib/action-state';
import { limits } from '@/lib/config';
import { Button } from '@/components/ui/Button';
import { Field, TextArea, TextInput } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/Alert';

export function ProjectForm() {
  const [state, formAction, pending] = useActionState(createProjectAction, initialActionState);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <Field id="title" label="Project title" error={errors.title}>
        <TextInput id="title" name="title" maxLength={limits.projectTitle} required aria-invalid={Boolean(errors.title)} />
      </Field>
      <Field id="summary" label="Summary" error={errors.summary} hint={`Up to ${limits.projectSummary} characters.`}>
        <TextArea id="summary" name="summary" rows={5} maxLength={limits.projectSummary} aria-invalid={Boolean(errors.summary)} />
      </Field>
      <Field id="stack" label="Stack" error={errors.stack} hint={`Comma-separated, up to ${limits.projectStackItems} items, for example: Next.js, Supabase.`}>
        <TextInput id="stack" name="stack" aria-invalid={Boolean(errors.stack)} />
      </Field>
      <FormMessage state={state} />
      <div>
        <Button type="submit" disabled={pending}>{pending ? 'Creating…' : 'Create project'}</Button>
      </div>
    </form>
  );
}
