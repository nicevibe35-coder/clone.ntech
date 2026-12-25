'use client';
import { useState, type ReactNode } from 'react';
import { buttonClasses } from './Button';

interface ConfirmButtonProps {
  children: ReactNode;
  message: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  // Without onConfirm, the confirm button submits the enclosing form (use it inside a <form action>).
  onConfirm?: () => void;
}

// Asks before a destructive action, in an accessible dialog with focus on Cancel first.
export function ConfirmButton({ children, message, variant = 'secondary', disabled, onConfirm }: ConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={buttonClasses(variant)} disabled={disabled} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message" className="w-full max-w-sm rounded-lg bg-white p-6">
            <h2 id="confirm-title" className="text-lg font-semibold">
              Are you sure?
            </h2>
            <p id="confirm-message" className="mt-2 text-sm text-neutral-700">
              {message}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" className={buttonClasses('secondary')} onClick={() => setOpen(false)} autoFocus>
                Cancel
              </button>
              <button
                type={onConfirm ? 'button' : 'submit'}
                className={buttonClasses('primary')}
                onClick={() => {
                  setOpen(false);
                  onConfirm?.();
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
