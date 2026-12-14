'use client';
import { useEffect, useState } from 'react';
import { Field, FormError } from '@/components/ui/Field';

type Pending = { kind: 'customer' | 'crew'; name: string; email: string; next: string };

/** After a first "Continue with Google": Google gave us the name and email, we still need a phone number (WhatsApp updates). */
export default function GoogleFinish() {
  const [p, setP] = useState<Pending | null>(null);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ name: '', phone: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/auth/google/pending').then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setLoadError(d.error || 'Your Google sign-in has expired. Please start again.'); return; }
      setP(d); setForm((f) => ({ ...f, name: d.name || '' }));
    }).catch(() => setLoadError('We could not reach the server. Check your connection and try again.'));
  }, []);

  async function submit() {
    if (saving) return;
    setError(''); setSaving(true);
    try {
      const r = await fetch('/api/auth/google/complete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(d.error || `Sign-up failed (server error ${r.status}). Please try again.`); return; }
      window.dispatchEvent(new Event('mm-auth'));
      window.location.assign(d.next || (p?.kind === 'crew' ? '/crew' : '/account'));
    } catch {
      setError('We could not reach the server. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 pt-14 pb-20">
      <h1 className="font-display font-extrabold text-3xl text-center mb-2">Almost done</h1>
      {loadError ? (
        <div className="card p-6 flex flex-col gap-4 text-center">
          <FormError>{loadError}</FormError>
          <a href="/account" className="btn btn-primary btn-lg">Back to log in</a>
        </div>
      ) : !p ? (
        <p className="text-muted text-center" role="status">Loading…</p>
      ) : (
        <>
          <p className="text-muted text-center mb-7">
            You&rsquo;re signing up with Google as <strong className="text-ink">{p.email}</strong>.
            Add your phone number so we can send {p.kind === 'crew' ? 'crew' : 'booking'} updates on WhatsApp.
          </p>
          <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="card p-6 flex flex-col gap-4" aria-label="Finish signing up">
            <Field label="Full name *"><input className="input" autoComplete="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></Field>
            <Field label="Phone (WhatsApp) *" hint="With country code if outside India, e.g. +971…"><input type="tel" className="input" autoComplete="tel" autoFocus value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></Field>
            <FormError>{error}</FormError>
            <button type="submit" disabled={saving} className="btn btn-primary btn-lg">{saving ? 'Creating account…' : p.kind === 'crew' ? 'Create Crew Account' : 'Create Account'}</button>
          </form>
        </>
      )}
    </div>
  );
}
