import { cookies } from 'next/headers';
import { featureFlags } from '@/lib/config';
import { CONSENT_COOKIE, parseConsent, type ConsentChoice } from '@/lib/consent';

// A place for an advertisement. It renders nothing unless ads are switched on in configuration
// AND the visitor allowed advertising cookies. No ad network code is included in this project.
// When an ad provider is chosen, its script must load only from inside this component's
// consent-checked branch.
async function readAdvertisingConsent(): Promise<ConsentChoice | null> {
  const store = await cookies();
  const raw = store.get(CONSENT_COOKIE)?.value;
  if (!raw) return null;
  try {
    return parseConsent(decodeURIComponent(raw));
  } catch {
    return null; // malformed cookie: treat as no consent
  }
}

export async function AdSlot({ name }: { name: string }) {
  if (!featureFlags.adsEnabled) return null;
  const consent = await readAdvertisingConsent();
  if (!consent?.advertising) return null;

  return (
    <aside aria-label="Advertisement" data-ad-slot={name} className="min-h-24 rounded-md border border-neutral-300 p-2 text-xs text-neutral-600">
      Advertisement
    </aside>
  );
}
