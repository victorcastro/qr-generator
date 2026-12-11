/**
 * Cookie consent for analytics (GDPR / ePrivacy), where required (see region.ts).
 * The choice is kept in localStorage and asked again after six months.
 */
export type Consent = 'granted' | 'denied';

const KEY = 'qr-consent';
const MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000;

export function readConsent(): Consent | null {
  try {
    const { value, at } = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? {};
    if ((value === 'granted' || value === 'denied') && Date.now() - at < MAX_AGE_MS) return value;
  } catch {
    /* storage unavailable or corrupt: ask again */
  }
  return null;
}

export function saveConsent(value: Consent): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ value, at: Date.now() }));
  } catch {
    /* storage unavailable: the choice lasts for this visit only */
  }
}

/** Delete the Google Analytics cookies after consent is withdrawn. */
export function clearAnalyticsCookies(): void {
  const host = location.hostname;
  for (const pair of document.cookie.split(';')) {
    const name = pair.split('=')[0].trim();
    if (!name.startsWith('_ga') && name !== '_gid') continue;
    for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  }
}
