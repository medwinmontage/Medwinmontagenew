'use client';
import { useEffect, useState } from 'react';
import { Field, FormError } from '@/components/ui/Field';
import GoogleButton, { useGoogleError } from './GoogleButton';

export type Me = { id: string; name: string; email: string };

type Mode = 'login' | 'register' | 'forgot';
type Step = 'find' | 'verify' | 'done';

/** Log in / register / forgot password — for customers (header dialog, /account) and for crew (/join-as-crew, /crew). */
export default function AuthForms({ onAuthed, kind = 'customer' }: { onAuthed: (me: Me) => void; kind?: 'customer' | 'crew' }) {
  const [tab, setTab] = useState<Mode>('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [regForm, setRegForm] = useState({ name: '', email: '', phone: '', password: '', password2: '' });
  // Forgot password
  const [step, setStep] = useState<Step>('find');
  const [info, setInfo] = useState('');
  const [fp, setFp] = useState({ identifier: '', code: '', password: '', password2: '' });
  const googleError = useGoogleError();
  // After Google, customers land on /account; crew come back to the crew page they started from.
  const [googleNext, setGoogleNext] = useState(kind === 'crew' ? '/crew' : '/account');
  useEffect(() => { if (kind === 'crew' && window.location.pathname === '/join-as-crew') setGoogleNext('/join-as-crew'); }, [kind]);

  async function post(url: string, body: unknown, fallback: string, announceLogin = true) {
    setError(''); setLoading(true);
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || `${fallback} (server error ${res.status}). Please try again in a minute.`); return null; }
      if (announceLogin) window.dispatchEvent(new Event('mm-auth')); // lets the header bell appear without a reload
      return data as { id: string; name: string; message?: string };
    } catch {
      setError('We could not reach the server. Check your connection and try again.');
      return null;
    } finally {
      setLoading(false);
    }
  }
  async function login() {
    if (loading) return;
    const data = await post(`/api/auth/${kind}/login`, loginForm, 'Login failed');
    if (data) onAuthed({ id: data.id, name: data.name, email: loginForm.identifier });
  }
  async function register() {
    if (loading) return;
    if (regForm.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (regForm.password !== regForm.password2) { setError('Passwords do not match.'); return; }
    const data = await post(`/api/auth/${kind}/register`, { name: regForm.name, email: regForm.email, phone: regForm.phone, password: regForm.password }, 'Registration failed');
    if (data) onAuthed({ id: data.id, name: data.name, email: regForm.email });
  }

  function openForgot() {
    setTab('forgot'); setStep('find'); setError(''); setInfo('');
    setFp({ identifier: loginForm.identifier, code: '', password: '', password2: '' });
  }
  async function requestCode() {
    if (loading) return;
    if (fp.identifier.trim().length < 3) { setError('Please enter the email or phone number you registered with.'); return; }
    const data = await post('/api/auth/password/request', { kind, identifier: fp.identifier }, 'We could not send the code', false);
    if (data) { setInfo(data.message || 'We have emailed you a 6-digit code.'); setStep('verify'); }
  }
  async function resetPassword() {
    if (loading) return;
    if (!/^\d{6}$/.test(fp.code.trim())) { setError('Enter the 6-digit code from the email.'); return; }
    if (fp.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (fp.password !== fp.password2) { setError('Passwords do not match.'); return; }
    const data = await post('/api/auth/password/reset', { kind, identifier: fp.identifier, code: fp.code.trim(), password: fp.password }, 'We could not change the password', false);
    if (data) { setStep('done'); setInfo(''); }
  }
  function backToLogin() {
    setLoginForm({ identifier: fp.identifier, password: '' });
    setTab('login'); setError(''); setStep('find');
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-1 p-1 mb-5 rounded-xl border border-line bg-paper-2" role="tablist" aria-label="Account">
        {(['login', 'register'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setError(''); }}
            className={`py-2.5 rounded-[9px] text-sm font-bold transition-all duration-200 ${tab === t ? 'bg-accent text-on-accent shadow-glow-sm' : 'text-muted hover:text-ink'}`}>
            {t === 'login' ? 'Log In' : 'Register'}
          </button>
        ))}
      </div>

      {(tab === 'login' || tab === 'register') && (
        <>
          <GoogleButton kind={kind} next={googleNext} label={tab === 'register' ? 'Sign up with Google' : 'Continue with Google'} />
          {googleError && !error && <FormError className="mb-4">{googleError}</FormError>}
        </>
      )}

      {tab === 'login' && (
        <form noValidate onSubmit={(e) => { e.preventDefault(); login(); }} className="flex flex-col gap-4">
          <Field label="Email or phone"><input className="input" autoComplete="username" value={loginForm.identifier} onChange={(e) => setLoginForm((f) => ({ ...f, identifier: e.target.value }))} /></Field>
          <Field label="Password"><input type="password" className="input" autoComplete="current-password" value={loginForm.password} onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))} /></Field>
          <button type="button" onClick={openForgot} className="self-start text-sm font-semibold text-accent underline underline-offset-4 -mt-1">Forgot password or account?</button>
          <FormError>{error}</FormError>
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg">{loading ? 'Logging in…' : 'Log In'}</button>
        </form>
      )}

      {tab === 'register' && (
        <form noValidate onSubmit={(e) => { e.preventDefault(); register(); }} className="flex flex-col gap-4">
          <Field label="Full name *"><input className="input" autoComplete="name" value={regForm.name} onChange={(e) => setRegForm((f) => ({ ...f, name: e.target.value }))} /></Field>
          <Field label="Email *" hint="We email a code to this address if you ever forget your password."><input type="email" className="input" autoComplete="email" value={regForm.email} onChange={(e) => setRegForm((f) => ({ ...f, email: e.target.value }))} /></Field>
          <Field label="Phone *"><input type="tel" className="input" autoComplete="tel" value={regForm.phone} onChange={(e) => setRegForm((f) => ({ ...f, phone: e.target.value }))} /></Field>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
            <Field label="Password *" hint="At least 8 characters"><input type="password" className="input" autoComplete="new-password" value={regForm.password} onChange={(e) => setRegForm((f) => ({ ...f, password: e.target.value }))} /></Field>
            <Field label="Confirm password *"><input type="password" className="input" autoComplete="new-password" value={regForm.password2} onChange={(e) => setRegForm((f) => ({ ...f, password2: e.target.value }))} /></Field>
          </div>
          <FormError>{error}</FormError>
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg">{loading ? 'Creating account…' : kind === 'crew' ? 'Create Crew Account' : 'Create Account'}</button>
        </form>
      )}

      {tab === 'forgot' && step === 'find' && (
        <form noValidate onSubmit={(e) => { e.preventDefault(); requestCode(); }} className="flex flex-col gap-4" aria-label="Find your account">
          <div>
            <h3 className="font-display font-bold text-lg">Find your account</h3>
            <p className="text-sm text-muted mt-1">Enter the email or phone number you registered with. We will email a 6-digit code to the email address on your account.</p>
          </div>
          <Field label="Email or phone"><input className="input" autoComplete="username" autoFocus value={fp.identifier} onChange={(e) => setFp((f) => ({ ...f, identifier: e.target.value }))} /></Field>
          <FormError>{error}</FormError>
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg">{loading ? 'Sending…' : 'Email me a code'}</button>
          <button type="button" onClick={() => { setTab('login'); setError(''); }} className="text-sm font-semibold text-muted hover:text-ink underline underline-offset-4">Back to log in</button>
        </form>
      )}

      {tab === 'forgot' && step === 'verify' && (
        <form noValidate onSubmit={(e) => { e.preventDefault(); resetPassword(); }} className="flex flex-col gap-4" aria-label="Enter your code">
          <div>
            <h3 className="font-display font-bold text-lg">Check your email</h3>
            <p className="text-sm text-muted mt-1" role="status">{info}</p>
            <p className="text-xs text-muted mt-1">Can&rsquo;t find it? Look in Spam / Promotions. Still nothing? You may have registered with a different email or phone — go back and try the other one.</p>
          </div>
          <Field label="6-digit code"><input className="input tracking-[0.4em] text-center text-lg font-bold" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={fp.code} onChange={(e) => setFp((f) => ({ ...f, code: e.target.value.replace(/\D/g, '') }))} /></Field>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
            <Field label="New password" hint="At least 8 characters"><input type="password" className="input" autoComplete="new-password" value={fp.password} onChange={(e) => setFp((f) => ({ ...f, password: e.target.value }))} /></Field>
            <Field label="Confirm new password"><input type="password" className="input" autoComplete="new-password" value={fp.password2} onChange={(e) => setFp((f) => ({ ...f, password2: e.target.value }))} /></Field>
          </div>
          <FormError>{error}</FormError>
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg">{loading ? 'Saving…' : 'Change password'}</button>
          <div className="flex justify-between gap-3 text-sm font-semibold">
            <button type="button" onClick={() => { setStep('find'); setError(''); }} className="text-muted hover:text-ink underline underline-offset-4">Use a different email/phone</button>
            <button type="button" disabled={loading} onClick={requestCode} className="text-accent underline underline-offset-4">Send a new code</button>
          </div>
        </form>
      )}

      {tab === 'forgot' && step === 'done' && (
        <div className="flex flex-col gap-4 text-center" role="status">
          <h3 className="font-display font-bold text-lg">Password changed</h3>
          <p className="text-sm text-muted">You can now log in with your new password. For your safety, any device that was logged in has been signed out.</p>
          <button type="button" onClick={backToLogin} className="btn btn-primary btn-lg">Log in</button>
        </div>
      )}
    </>
  );
}
