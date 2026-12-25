// Cookie consent model. Essential storage (this consent cookie, the login session) needs no consent.
export const CONSENT_COOKIE = 'ntech_consent';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export interface ConsentChoice {
  analytics: boolean;
  advertising: boolean;
}

export const rejectAll: ConsentChoice = { analytics: false, advertising: false };
export const acceptAll: ConsentChoice = { analytics: true, advertising: true };

// Parse the cookie value. Anything malformed means "no decision yet".
export function parseConsent(raw: string | undefined): ConsentChoice | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as Record<string, unknown>).analytics === 'boolean' &&
      typeof (value as Record<string, unknown>).advertising === 'boolean'
    ) {
      const record = value as Record<string, boolean>;
      return { analytics: record.analytics === true, advertising: record.advertising === true };
    }
    return null;
  } catch {
    return null;
  }
}

export function consentCookieString(choice: ConsentChoice): string {
  const value = encodeURIComponent(JSON.stringify(choice));
  return `${CONSENT_COOKIE}=${value}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`;
}
