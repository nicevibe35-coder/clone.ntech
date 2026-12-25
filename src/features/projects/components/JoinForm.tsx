'use client';
import { useActionState } from 'react';
import { requestToJoinAction } from '../actions';
import { initialActionState } from '@/lib/action-state';
import { limits } from '@/lib/config';
import { Button } from '@/components/ui/Button';
import { Field, TextArea } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/Alert';

export function JoinForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(requestToJoinAction, initialActionState);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="projectId" value={projectId} />
      <Field id="join-message" label="Why would you like to join?" error={errors.message} hint={`Up to ${limits.joinMessage} characters.`}>
        <TextArea id="join-message" name="message" rows={3} maxLength={limits.joinMessage} aria-invalid={Boolean(errors.message)} />
      </Field>
      <FormMessage state={state} />
      <div>
        <Button type="submit" disabled={pending}>{pending ? 'Sending…' : 'Request to join'}</Button>
      </div>
    </form>
  );
}
