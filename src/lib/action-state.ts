// Shared result shape for Server Actions used with useActionState.
export type ActionState =
  | { status: 'idle' }
  | { status: 'error'; message: string; fieldErrors?: Record<string, string> }
  | { status: 'success'; message: string };

export const initialActionState: ActionState = { status: 'idle' };
