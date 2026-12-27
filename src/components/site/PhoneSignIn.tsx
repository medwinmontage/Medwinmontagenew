'use client';
import { useEffect, useRef, useState } from 'react';
import { Field, FormError } from '@/components/ui/Field';

export async function postJson<T = Record<string, unknown>>(url: string, body: unknown): Promise<{ ok: boolean; data: T & { error?: string } }> {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { ok: res.ok, data: (await res.json().catch(() => ({ error: 'Something went wrong. Try again.' }))) as T & { error?: string } };
  } catch {
    return { ok: false, data: { error: 'We could not reach the server. Check your connection and try again.' } as T & { error?: string } };
  }
}

/** Counts down the seconds before another code can be asked for. */
export function useWait(): [number, (s: number) => void] {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, setLeft];
}

export function CodeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <Field label="Code from the SMS">
      {/* one-time-code lets iPhones and Android phones offer the code from the message */}
      <input ref={ref} className="input !text-xl font-bold tracking-[0.3em] tabular-nums" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} />
    </Field>
  );
}

/** Phone number → SMS code → (new customers) name. The same steps sign someone in or create the account. */
export default function PhoneSignIn({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const [step, setStep] = useState<'phone' | 'code' | 'name'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useWait();

  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError('');
    await fn();
    setBusy(false);
  }
  const send = () => run(async () => {
    const r = await postJson<{ wait: number }>('/api/auth/phone/send', { phone });
    if (!r.ok) { setError(r.data.error!); return; }
    setCode(''); setWait(r.data.wait); setStep('code');
  });
  const verify = () => run(async () => {
    const r = await postJson<{ isNew: boolean }>('/api/auth/phone/verify', { phone, code });
    if (!r.ok) { setError(r.data.error!); return; }
    if (r.data.isNew) setStep('name'); else onDone();
  });
  const finish = () => run(async () => {
    const r = await postJson('/api/auth/phone/complete', { name });
    if (!r.ok) { setError(r.data.error!); return; }
    onDone();
  });

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); if (step === 'phone') send(); else if (step === 'code') verify(); else finish(); }}>
      {step === 'phone' && (
        <Field label="Mobile number" hint="We send a code by SMS. This signs you in, or creates your account if you are new.">
          <span className="flex">
            <span className="input !w-auto !rounded-r-none !border-r-0 text-muted" aria-hidden>+91</span>
            <input className="input !rounded-l-none" type="tel" inputMode="tel" autoComplete="tel-national" autoFocus value={phone} onChange={(e) => setPhone(e.target.value)} />
          </span>
        </Field>
      )}
      {step === 'code' && (
        <>
          <p className="text-sm">We sent a code to <b>{phone}</b>. <button type="button" className="font-bold underline underline-offset-4 decoration-accent" onClick={() => { setStep('phone'); setError(''); }}>Change number</button></p>
          <CodeInput value={code} onChange={setCode} />
        </>
      )}
      {step === 'name' && <Field label="Your name" hint="Your number is confirmed. This is the last step."><input className="input" autoComplete="name" autoFocus value={name} onChange={(e) => setName(e.target.value)} /></Field>}
      <FormError>{error}</FormError>
      <button type="submit" disabled={busy} className="btn btn-primary btn-lg">
        {busy ? 'Please wait…' : step === 'phone' ? 'Send code' : step === 'code' ? 'Confirm code' : 'Create account'}
      </button>
      {step === 'code' && <button type="button" onClick={send} disabled={wait > 0 || busy} className="btn btn-ghost">{wait > 0 ? `Send again in ${wait} s` : 'Send the code again'}</button>}
      {step !== 'name' && <button type="button" onClick={onBack} className="text-sm font-bold text-muted hover:text-ink py-2">Other ways to sign in</button>}
    </form>
  );
}
