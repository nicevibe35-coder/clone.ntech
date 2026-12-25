'use client';
import { useEffect, useState } from 'react';
import { CONSENT_COOKIE, acceptAll, consentCookieString, parseConsent, rejectAll, type ConsentChoice } from '@/lib/consent';
import { Button } from '@/components/ui/Button';

// Name of the window event that reopens the banner (used by the "Change cookie choices" button).
export const OPEN_CONSENT_EVENT = 'ntech:open-consent';

function readCookie(): ConsentChoice | null {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent(match ? decodeURIComponent(match.slice(CONSENT_COOKIE.length + 1)) : undefined);
}

export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [managing, setManaging] = useState(false);
  const [draft, setDraft] = useState<ConsentChoice>(rejectAll);

  useEffect(() => {
    const existing = readCookie();
    if (!existing) setOpen(true);
    else setDraft(existing);
    const reopen = () => {
      setDraft(readCookie() ?? rejectAll);
      setManaging(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  function save(choice: ConsentChoice) {
    document.cookie = consentCookieString(choice);
    setOpen(false);
    setManaging(false);
  }

  if (!open) return null;

  return (
    <div role="region" aria-label="Cookie choices" className="fixed inset-x-0 bottom-0 z-40 border-t border-black bg-white p-4 shadow-none">
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <p className="text-sm leading-relaxed">
          We use essential cookies to keep you signed in and remember your choices. These need no consent. Optional cookies for analytics and advertising are off unless you allow them.
          See our <a href="/legal/cookies" className="underline">Cookie Policy</a>.
        </p>

        {managing ? (
          <fieldset className="flex flex-col gap-3 text-sm">
            <legend className="mb-2 font-semibold">Optional cookies</legend>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="h-5 w-5" checked={draft.analytics} onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })} />
              Analytics (measure how the site is used)
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="h-5 w-5" checked={draft.advertising} onChange={(e) => setDraft({ ...draft, advertising: e.target.checked })} />
              Advertising (show ads when they are enabled)
            </label>
          </fieldset>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => save(rejectAll)}>Reject optional</Button>
          {managing ? (
            <Button onClick={() => save(draft)}>Save choices</Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setManaging(true)}>Manage</Button>
              <Button onClick={() => save(acceptAll)}>Accept all</Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
