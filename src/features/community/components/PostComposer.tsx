'use client';
import { useActionState, useState } from 'react';
import { createPostAction } from '../actions';
import { initialActionState } from '@/lib/action-state';
import { limits } from '@/lib/config';
import { Button } from '@/components/ui/Button';
import { Field, TextArea, TextInput } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/Alert';

export function PostComposer() {
  const [state, formAction, pending] = useActionState(createPostAction, initialActionState);
  const [body, setBody] = useState('');
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <Field id="title" label="Title" error={errors.title} hint={`${limits.postTitle} characters maximum`}>
        <TextInput id="title" name="title" maxLength={limits.postTitle} required aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-error' : undefined} />
      </Field>
      <Field id="body" label="Share something" error={errors.body} hint={`${body.length} of ${limits.postBody} characters`}>
        <TextArea id="body" name="body" rows={3} maxLength={limits.postBody} value={body} onChange={(e) => setBody(e.target.value)} aria-invalid={Boolean(errors.body)} aria-describedby={errors.body ? 'body-error' : undefined} />
      </Field>
      <Field id="code" label="Code (optional)" error={errors.code} hint={`Up to ${limits.postCode} characters.`}>
        <TextArea id="code" name="code" rows={4} className="font-mono text-sm" spellCheck={false} aria-invalid={Boolean(errors.code)} />
      </Field>
      <FormMessage state={state} />
      <div>
        <Button type="submit" disabled={pending}>{pending ? 'Posting…' : 'Post'}</Button>
      </div>
    </form>
  );
}
