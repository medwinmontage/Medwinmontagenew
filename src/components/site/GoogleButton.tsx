'use client';
import { useEffect, useState } from 'react';

const MESSAGES: Record<string, string> = {
  cancelled: 'Google sign-in was cancelled.',
  expired: 'That Google sign-in took too long or was opened in another tab. Please try again.',
  suspended: 'This account has been suspended. Please contact us.',
  conflict: 'This email is already linked to a different Google account. Log in with your password instead.',
  unverified: 'Google has not verified that email address yet, so we could not use it.',
  busy: 'Too many sign-in attempts — please wait a few minutes and try again.',
  off: 'Google sign-in is not switched on yet. Please use email and password.',
  failed: 'Google sign-in did not work just now. Please try again, or use email and password.',
};

let enabledCache: boolean | null = null;

/** Reads (and removes) ?google_error=… that the Google callback adds when something went wrong. */
export function useGoogleError(): string {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const u = new URL(window.location.href);
    const code = u.searchParams.get('google_error');
    if (!code && !u.searchParams.has('google')) return;
    if (code) setMsg(MESSAGES[code] || MESSAGES.failed);
    u.searchParams.delete('google_error'); u.searchParams.delete('google');
    window.history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
  }, []);
  return msg;
}

/** "Continue with Google". Hidden until the site owner has set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET. */
export default function GoogleButton({ kind, next, label = 'Continue with Google' }: { kind: 'customer' | 'crew'; next: string; label?: string }) {
  const [enabled, setEnabled] = useState<boolean | null>(enabledCache);
  const [going, setGoing] = useState(false);
  useEffect(() => {
    if (enabledCache !== null) return;
    fetch('/api/auth/google/status').then((r) => r.json()).then((d) => { enabledCache = !!d.enabled; setEnabled(enabledCache); }).catch(() => setEnabled(false));
  }, []);
  if (!enabled) return null;

  const href = `/api/auth/google/start?kind=${kind}&next=${encodeURIComponent(next)}`;
  return (
    <div className="flex flex-col gap-4 mb-5">
      <a href={href} onClick={() => setGoing(true)} aria-busy={going} data-testid="google-signin"
        className="btn btn-lg w-full justify-center gap-3 border border-line bg-paper text-ink hover:border-accent transition-colors">
        <svg aria-hidden="true" viewBox="0 0 48 48" className="w-5 h-5 flex-shrink-0">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        <span>{going ? 'Opening Google…' : label}</span>
      </a>
      <div className="flex items-center gap-3 text-xs font-semibold text-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
