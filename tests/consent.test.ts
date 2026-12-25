import { describe, expect, it } from 'vitest';
import { acceptAll, consentCookieString, parseConsent, rejectAll } from '@/lib/consent';

describe('consent', () => {
  it('returns null for missing or malformed cookies', () => {
    expect(parseConsent(undefined)).toBeNull();
    expect(parseConsent('not json')).toBeNull();
    expect(parseConsent('{"analytics":"yes"}')).toBeNull();
  });

  it('round-trips a choice through the cookie string', () => {
    const cookie = consentCookieString(acceptAll);
    const raw = cookie.split(';')[0]?.split('=').slice(1).join('=');
    expect(parseConsent(decodeURIComponent(raw ?? ''))).toEqual(acceptAll);
  });

  it('reject-all is the default when a choice is stored as rejected', () => {
    expect(parseConsent(JSON.stringify(rejectAll))).toEqual(rejectAll);
  });
});
