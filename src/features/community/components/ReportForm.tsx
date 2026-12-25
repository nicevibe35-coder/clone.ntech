'use client';
import { useActionState } from 'react';
import { reportAction } from '../actions';
import { initialActionState } from '@/lib/action-state';
import { limits } from '@/lib/config';
import { Button } from '@/components/ui/Button';
import { Field, TextArea } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/Alert';

export function ReportForm({ kind, targetId }: { kind: 'post' | 'comment' | 'project'; targetId: string }) {
  const [state, formAction, pending] = useActionState(reportAction, initialActionState);
  const errors = state.status === 'error' ? state.fieldErrors ?? {} : {};
  const id = `report-${kind}-${targetId}`;
  return (
    <form action={formAction} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="targetId" value={targetId} />
      <Field id={id} label={`Report this ${kind}`} error={errors.reason} hint={`Tell us what is wrong, up to ${limits.reportReason} characters.`}>
        <TextArea id={id} name="reason" rows={2} maxLength={limits.reportReason} aria-invalid={Boolean(errors.reason)} />
      </Field>
      <FormMessage state={state} />
      <div>
        <Button type="submit" variant="secondary" disabled={pending}>{pending ? 'Sending…' : 'Send report'}</Button>
      </div>
    </form>
  );
}
