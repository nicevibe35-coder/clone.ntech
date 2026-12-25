'use client';
import { useActionState } from 'react';
import { addCommentAction } from '../actions';
import { initialActionState } from '@/lib/action-state';
import { limits } from '@/lib/config';
import { Button } from '@/components/ui/Button';
import { Field, TextArea } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/Alert';

export function CommentForm({ postId }: { postId: string }) {
  const [state, formAction, pending] = useActionState(addCommentAction, initialActionState);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="postId" value={postId} />
      <Field id="comment" label="Add a comment" error={errors.body} hint={`Up to ${limits.commentBody} characters.`}>
        <TextArea id="comment" name="body" rows={2} maxLength={limits.commentBody} aria-invalid={Boolean(errors.body)} />
      </Field>
      <FormMessage state={state} />
      <div>
        <Button type="submit" disabled={pending}>{pending ? 'Adding…' : 'Comment'}</Button>
      </div>
    </form>
  );
}
