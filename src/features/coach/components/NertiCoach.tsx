'use client';

import { useEffect, useRef, useState } from 'react';

export function NertiCoach() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {isOpen ? (
        <section
          aria-labelledby="nerti-title"
          aria-modal="false"
          className="flex max-h-[min(34rem,calc(100dvh-7rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-neutral-300 bg-white shadow-xl"
          role="dialog"
        >
          <div className="flex items-start justify-between gap-4 border-b border-neutral-200 p-4">
            <div>
              <h2 id="nerti-title" className="font-semibold">Nerti</h2>
              <p className="mt-1 text-xs text-neutral-600">Your learning coach</p>
            </div>
            <button
              type="button"
              aria-label="Close Nerti"
              className="rounded-md p-1 text-neutral-700 hover:bg-neutral-100"
              onClick={() => {
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            <div className="max-w-[90%] rounded-lg bg-neutral-100 p-3 text-sm leading-6">
              <p>Hi, I&apos;m Nerti. I&apos;ll help you work through concepts with questions and hints, not just give away the answer.</p>
            </div>
            <p className="text-xs leading-5 text-neutral-600">
              Preview: AI replies aren&apos;t connected yet, so messages are not sent. When available, double-check AI guidance and never share passwords or private information.
            </p>
          </div>

          <div className="border-t border-neutral-200 p-3">
            <label htmlFor="nerti-message" className="sr-only">Message Nerti</label>
            <textarea
              id="nerti-message"
              rows={2}
              disabled
              placeholder="Ask a question about your lesson..."
              className="w-full resize-none rounded-md border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm text-neutral-700 placeholder:text-neutral-500 disabled:cursor-not-allowed"
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-xs text-neutral-600">Coach service coming soon</span>
              <button
                type="button"
                disabled
                className="rounded-md bg-black px-3 py-2 text-sm font-medium text-white opacity-50"
              >
                Send
              </button>
            </div>
          </div>
        </section>
      ) : null}

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close Nerti coach' : 'Open Nerti coach'}
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-black bg-black px-5 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-neutral-800"
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
          <path d="M3.5 4.5h13v9h-7l-4 3v-3h-2v-9Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M7 8h6M7 10.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        Ask Nerti
      </button>
    </div>
  );
}
