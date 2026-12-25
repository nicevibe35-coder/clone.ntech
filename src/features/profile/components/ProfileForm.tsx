'use client';
import { useActionState } from 'react';
import { updateProfileAction } from '../actions';
import { initialActionState } from '@/lib/action-state';
import { Button } from '@/components/ui/Button';
import { Field, TextArea, TextInput } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/Alert';
import type { Profile } from '@/lib/types';

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialActionState);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <Field id="displayName" label="Display name" error={errors.displayName}>
        <TextInput id="displayName" name="displayName" defaultValue={profile.display_name} maxLength={60} aria-invalid={Boolean(errors.displayName)} />
      </Field>
      <Field id="bio" label="Bio" error={errors.bio} hint="Up to 500 characters.">
        <TextArea id="bio" name="bio" rows={4} defaultValue={profile.bio ?? ''} maxLength={500} aria-invalid={Boolean(errors.bio)} />
      </Field>
      <Field id="website" label="Website" error={errors.website} hint="Optional. Must start with https:// or http://.">
        <TextInput id="website" name="website" type="url" defaultValue={profile.website ?? ''} aria-invalid={Boolean(errors.website)} />
      </Field>
      <FormMessage state={state} />
      <div>
        <Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save profile'}</Button>
      </div>
    </form>
  );
}
