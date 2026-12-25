'use client';
import { Button } from '@/components/ui/Button';
import { OPEN_CONSENT_EVENT } from './CookieBanner';

export function CookieSettingsButton() {
  return (
    <Button variant="secondary" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      Change cookie choices
    </Button>
  );
}
