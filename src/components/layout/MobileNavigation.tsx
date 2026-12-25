'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { siteNavigationLinks } from './site-navigation-links';

export function MobileNavigation({ staff }: { staff: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    firstLinkRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      } else if (event.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        if (!focusable?.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-neutral-300 hover:bg-neutral-100 lg:hidden"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {isOpen ? (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 bg-black/30 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 h-full w-full cursor-default"
            onClick={() => {
              setIsOpen(false);
              triggerRef.current?.focus();
            }}
          />
          <aside
            ref={dialogRef}
            id="mobile-navigation"
            aria-label="Mobile navigation"
            aria-modal="true"
            className="relative z-10 h-full w-[min(18rem,85vw)] overflow-y-auto border-r border-neutral-300 bg-white p-4 shadow-xl"
            role="dialog"
          >
            <nav className="flex flex-col gap-1">
              {siteNavigationLinks.map((link, index) => (
                <Link
                  key={link.href}
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={link.href}
                  className="rounded-md px-3 py-3 text-sm font-medium hover:bg-neutral-100"
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              {staff ? (
                <Link
                  href="/admin"
                  className="rounded-md px-3 py-3 text-sm font-medium hover:bg-neutral-100"
                  onClick={() => setIsOpen(false)}
                >
                  Admin
                </Link>
              ) : null}
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );
}
