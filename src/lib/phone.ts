// One way to write each phone number, so the same person is always found.
// Indian numbers are stored as 10 digits (as existing accounts are); others with + and the country code.

export function canonicalPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const plus = raw.trim().startsWith('+') || raw.trim().startsWith('00');
  const d = raw.replace(/\D/g, '').replace(/^00/, '');
  const local = d.replace(/^0+/, '');
  if (/^[6-9]\d{9}$/.test(local)) return local;
  if (/^91[6-9]\d{9}$/.test(d)) return d.slice(2);
  return plus && d.length >= 8 && d.length <= 15 ? `+${d}` : null;
}
export const isIndianMobile = (canonical: string) => /^[6-9]\d{9}$/.test(canonical);

/** The ways one number may have been saved by older forms. */
export function phoneVariants(canonical: string): string[] {
  if (!isIndianMobile(canonical)) return [canonical, canonical.slice(1)];
  const a = canonical.slice(0, 5), b = canonical.slice(5);
  return [canonical, `+91${canonical}`, `91${canonical}`, `0${canonical}`, `+91 ${canonical}`, `${a} ${b}`, `+91 ${a} ${b}`, `+91-${canonical}`];
}

// The database needs an email for every account. Someone who signs up by phone gets one that can never
// receive mail (".invalid" is reserved for this); it is never shown to anyone.
const NO_EMAIL = '@phone.invalid';
export const placeholderEmail = (canonical: string) => `${canonical.replace(/\D/g, '')}${NO_EMAIL}`;
export const shownEmail = (email: string) => (email.endsWith(NO_EMAIL) ? '' : email);
