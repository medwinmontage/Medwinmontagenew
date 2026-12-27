'use client';
import { useEffect, useState } from 'react';

const MESSAGES: Record<string, string> = {
  cancelled: 'Google sign-in was cancelled.',
  expired: 'That Google sign-in took too long. Press “Continue with Google” again.',
  suspended: 'This account has been suspended. Please contact us.',
  conflict: 'This email is already used by an account that signs in another way. Sign in with your phone number instead.',
  unverified: 'Google has not verified that email address yet, so it could not be used.',
  busy: 'Too many attempts. Wait a few minutes and try again.',
  off: 'Google sign-in is not switched on yet. Use email and password for now.',
  failed: 'Google sign-in did not work just now. Try again, or use another way to sign in.',
};

/** Reads (and removes) ?google_error=… that comes back when something went wrong. */
export function useGoogleError(): string {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const u = new URL(window.location.href);
    const code = u.searchParams.get('google_error');
    if (!code) return;
    setMsg(MESSAGES[code] || MESSAGES.failed);
    u.searchParams.delete('google_error');
    window.history.replaceState(null, '', u.pathname + u.search + u.hash);
  }, []);
  return msg;
}

export default function GoogleButton() {
  const [going, setGoing] = useState(false);
  // Coming back with the browser's Back button must not leave "Opening Google…" on screen.
  useEffect(() => { const f = () => setGoing(false); window.addEventListener('pageshow', f); return () => window.removeEventListener('pageshow', f); }, []);
  return (
    <a href="/api/auth/google/start?next=/account" onClick={() => setGoing(true)} aria-busy={going} className="btn btn-ghost btn-lg w-full !gap-3 !bg-white !text-[#1F1F1F] !border-[#747775]">
      <svg aria-hidden="true" viewBox="0 0 48 48" className="!w-5 !h-5">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      <span>{going ? 'Opening Google…' : 'Continue with Google'}</span>
    </a>
  );
}
