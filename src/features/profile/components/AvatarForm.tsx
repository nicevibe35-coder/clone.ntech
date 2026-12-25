'use client';
import { useActionState } from 'react';
import { uploadAvatarAction } from '../actions';
import { initialActionState } from '@/lib/action-state';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/Alert';

export function AvatarForm() {
  const [state, formAction, pending] = useActionState(uploadAvatarAction, initialActionState);
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label htmlFor="avatar" className="text-sm font-medium">Profile picture (PNG, JPEG or WebP, up to 2 MB)</label>
      <input id="avatar" name="avatar" type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
      <FormMessage state={state} />
      <div>
        <Button type="submit" variant="secondary" disabled={pending}>{pending ? 'Uploading…' : 'Upload picture'}</Button>
      </div>
    </form>
  );
}
