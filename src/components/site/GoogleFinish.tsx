'use client';
import LegalNote from './LegalNote';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Field, FormError } from '@/components/ui/Field';
import { CodeInput, postJson, useWait } from './PhoneSignIn';

/** After a first "Continue with Google": Google gave the name and email, and the account still needs a phone number. */
export default function GoogleFinish() {
  const [who, setWho] = useState<{ name: string; email: string } | null>(null);
  const [gone, setGone] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [asked, setAsked] = useState(false); // a code was sent
  const [checks, setChecks] = useState(false); // SMS is switched on
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useWait();

  useEffect(() => {
    fetch('/api/auth/google/pending', { cache: 'no-store' }).then(async (r) => {
      const d = await r.json();
      if (!r.ok) { setGone(d.error); return; }
      setWho(d); setName(d.name || '');
    }).catch(() => setGone('We could not reach the server. Check your connection and start again.'));
    fetch('/api/auth/methods').then((r) => r.json()).then((d) => setChecks(!!d.phoneCheck)).catch(() => {});
  }, []);

  const foreign = phone.trim().startsWith('+') && !/^\+\s*91/.test(phone.trim());
  async function send() {
    const r = await postJson<{ wait: number }>('/api/auth/phone/send', { phone });
    if (!r.ok) { setError(r.data.error!); return; }
    setAsked(true); setCode(''); setWait(r.data.wait);
  }
  async function submit() {
    if (busy) return;
    setBusy(true); setError('');
    if (checks && !foreign && !asked) await send();
    else {
      const r = await postJson<{ next: string }>('/api/auth/google/complete', { name, phone, ...(asked ? { code } : {}) });
      if (r.ok) { window.location.assign(r.data.next || '/account'); return; }
      setError(r.data.error!);
    }
    setBusy(false);
  }

  return (
    <div className="max-w-md mx-auto px-5 pt-14 pb-20">
      <h1 className="font-display font-extrabold text-3xl text-center mb-2">One last step</h1>
      {gone ? (
        <div className="card p-6 mt-6 flex flex-col gap-4"><FormError>{gone}</FormError><Link href="/account" className="btn btn-primary btn-lg">Back to sign in</Link></div>
      ) : !who ? <p className="text-muted text-center" role="status">Loading…</p> : (
        <>
          <p className="text-muted text-center mb-7">You are signing up with Google as <b className="text-ink">{who.email}</b>. Add your phone number so we can reach you about your bookings.</p>
          <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="card p-6 flex flex-col gap-4">
            <Field label="Your name"><input className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Mobile number" hint="Outside India, start with your country code, for example +971."><input type="tel" className="input" autoComplete="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setAsked(false); }} /></Field>
            {asked && <CodeInput value={code} onChange={setCode} />}
            <FormError>{error}</FormError>
            <button type="submit" disabled={busy} className="btn btn-primary btn-lg">{busy ? 'Please wait…' : checks && !foreign && !asked ? 'Send code' : 'Create account'}</button>
            <LegalNote action="creating an account" />
            {asked && <button type="button" disabled={wait > 0 || busy} onClick={send} className="btn btn-ghost">{wait > 0 ? `Send again in ${wait} s` : 'Send the code again'}</button>}
          </form>
        </>
      )}
    </div>
  );
}
