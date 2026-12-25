import type { ReactNode } from 'react';
import type { ActionState } from '@/lib/action-state';

// Status message for forms. Uses text labels as well as borders, so meaning does not depend on colour.
export function FormMessage({ state }: { state: ActionState }) {
  if (state.status === 'idle') return null;
  const isError = state.status === 'error';
  return (
    <p
      role={isError ? 'alert' : 'status'}
      className={`rounded-md border px-3 py-2 text-sm ${isError ? 'border-black font-medium' : 'border-neutral-400'}`}
    >
      <span className="font-semibold">{isError ? 'Error:' : 'Done:'}</span>{' '}
      {state.message}
    </p>
  );
}

export function Notice({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'strong' }) {
  return (
    <div className={`rounded-md border px-4 py-3 text-sm ${tone === 'strong' ? 'border-black font-medium' : 'border-neutral-400'}`}>
      {children}
    </div>
  );
}
