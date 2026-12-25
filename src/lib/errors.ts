// Turn unknown failures into messages that are safe to show. Details go to the server log only.
import type { ActionState } from './action-state';

export function logServerError(context: string, error: unknown): void {
  // Server-side only. Do not log passwords, tokens or personal data here.
  console.error(`[${context}]`, error instanceof Error ? error.message : 'unknown error');
}

export function failure(message: string, fieldErrors?: Record<string, string>): ActionState {
  return fieldErrors ? { status: 'error', message, fieldErrors } : { status: 'error', message };
}

export function genericFailure(context: string, error: unknown): ActionState {
  logServerError(context, error);
  return failure('Something went wrong. Please try again.');
}

// Map database messages from RLS and our triggers to friendly text.
export function friendlyDbMessage(error: { message: string; code?: string }): string {
  if (error.code === '42501' || /row-level security/i.test(error.message)) {
    return 'You do not have permission to do that.';
  }
  if (error.code === '23505' || /duplicate key/i.test(error.message)) {
    return 'That already exists.';
  }
  if (/only staff can hide content|role changes must go through/i.test(error.message)) {
    return 'You do not have permission to do that.';
  }
  return 'Something went wrong. Please try again.';
}
