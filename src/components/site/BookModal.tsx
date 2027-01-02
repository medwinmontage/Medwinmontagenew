'use client';
import LegalNote from './LegalNote';
import { useMemo, useState } from 'react';
import { useModals } from './ModalContext';
import Icon from './Icon';
import BrandIcon from './BrandIcon';
import Modal from '@/components/ui/Modal';
import { Field, FormError, SuccessMark } from '@/components/ui/Field';
import { openWhatsApp, buildEventWhatsAppMessage, buildServiceWhatsAppMessage } from '@/lib/whatsapp';

const BUDGETS = ['Under ₹10,000', '₹10,000 – ₹25,000', '₹25,000 – ₹75,000', '₹75,000+', 'Not sure yet'];
const BLANK = { eventType: '', eventDate: '', eventTime: '', place: '', name: '', phone: '', email: '', budget: '', notes: '', company: '', gst: '' };

const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

/**
 * The one booking form. Event: type, then date and place, then name and phone.
 * Service: pick services, then name, phone and town. Everything else is optional.
 * What a visitor typed is kept if they close it by accident.
 */
export default function BookModal({ eventTypes, services, whatsappNumber }: { eventTypes: string[]; services: string[]; whatsappNumber?: string }) {
  const { state, closeBook } = useModals();
  const open = state.book !== null;
  const [mode, setMode] = useState<'event' | 'service' | null>(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(BLANK);
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<{ ref: string; message: string } | null>(null);
  const set = (k: keyof typeof BLANK, v: string) => { setForm((f) => ({ ...f, [k]: v })); if (error) setError(''); };

  // Set up during render rather than in an effect, so the first thing seen is already the right step.
  const [opened, setOpened] = useState<typeof state.book>(null);
  const [suggested, setSuggested] = useState(''); // the place a page filled in, replaced by the next page's unless the visitor changed it
  if (state.book !== opened) {
    const p = state.book;
    setOpened(p);
    if (p) {
      setError(''); setDone(null);
      setMode(p.mode ?? null);
      if (p.place) { const old = suggested; setForm((f) => ({ ...f, place: !f.place || f.place === old ? p.place! : f.place })); setSuggested(p.place); }
      if (p.eventType) setForm((f) => ({ ...f, eventType: p.eventType! }));
      if (p.service) setPicked([p.service]);
      setStep((p.mode === 'event' && p.eventType) || (p.mode === 'service' && p.service) ? 2 : 1);
    }
  }

  // A page can ask for a service that is not in the admin list (SEO, for example): show it as a choice too.
  const options = useMemo(() => Array.from(new Set([...services, ...picked])), [services, picked]);
  const last = mode === 'event' ? 3 : 2;

  function problem(): string {
    if (mode === 'event') {
      if (step === 1 && !form.eventType) return 'Choose the kind of event.';
      if (step === 2) {
        if (!form.eventDate) return 'Choose the date. If it is not fixed, pick the most likely one.';
        if (form.eventDate < today()) return 'That date has already passed. Choose a coming date.';
        if (!form.place.trim()) return 'Enter the venue or town.';
      }
    } else if (step === 1 && picked.length === 0) return 'Choose at least one service.';
    if (step === last) {
      if (!form.name.trim()) return 'Enter your name.';
      if (form.phone.replace(/\D/g, '').length < 10) return 'Enter a 10-digit phone number so we can call you.';
      if (mode === 'service' && !form.place.trim()) return 'Enter your town or city.';
      if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Check the email address, or leave it empty.';
    }
    return '';
  }

  async function submit() {
    if (loading) return;
    const p = problem();
    if (p) { setError(p); return; }
    if (step < last) { setError(''); setStep(step + 1); return; }
    setLoading(true); setError('');
    const contact = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), location: form.place.trim() };
    const body = mode === 'event'
      ? { ...contact, eventType: form.eventType, eventDate: form.eventDate, eventTime: form.eventTime, budget: form.budget, notes: form.notes.trim() }
      : { ...contact, mode: 'service', categories: picked, detailsJson: form.notes.trim() ? { note: form.notes.trim() } : {}, company: form.company.trim(), gst: form.gst.trim() };
    const res = await fetch(mode === 'event' ? '/api/bookings' : '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setLoading(false);
    if (!res?.ok || !data?.ref) { setError(data?.error || 'This was not sent. Check your internet connection and try again.'); return; }
    const message = mode === 'event'
      ? buildEventWhatsAppMessage({ ...contact, eventType: form.eventType, eventDate: form.eventDate, eventTime: form.eventTime, budget: form.budget, notes: form.notes.trim(), ref: data.ref })
      : buildServiceWhatsAppMessage({ ...contact, company: form.company.trim(), gst: form.gst.trim(), notes: form.notes.trim() }, picked, data.ref);
    setDone({ ref: data.ref, message });
    openWhatsApp(message, whatsappNumber); // some phones block this, so the button below does the same
  }

  function close() {
    if (done) { setForm(BLANK); setPicked([]); }
    closeBook();
  }
  function back() {
    setError('');
    if (step > 1) setStep(step - 1); else setMode(null);
  }
  const choose = (m: 'event' | 'service') => { setMode(m); setStep(1); setError(''); };

  const title = done ? 'Request sent' : mode === null ? 'What would you like to book?' : mode === 'event'
    ? ['What kind of event?', 'When and where?', 'Who should we call?'][step - 1]
    : ['What do you need?', 'Who should we call?'][step - 1];

  const person = (
    <>
      <Field label="Your name"><input className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
      <Field label="Phone number" hint="We call this number to confirm."><input type="tel" inputMode="tel" className="input" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
    </>
  );
  const email = <Field label="Email"><input type="email" className="input" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></Field>;
  const notes = <Field label="Anything else we should know?"><textarea className="input" maxLength={2000} value={form.notes} onChange={(e) => set('notes', e.target.value)} /></Field>;

  return (
    <Modal open={open} onClose={close} title={title} size="lg">
      {done ? (
        <div className="text-center py-2" role="status">
          <SuccessMark />
          <p className="text-lg font-bold">We have your request, {form.name.trim().split(' ')[0]}.</p>
          <p className="text-sm text-muted mt-2 max-w-[44ch] mx-auto">Send it to us on WhatsApp as well for the quickest reply. We will call {form.phone} to confirm. Nothing is booked until we have spoken.</p>
          <button type="button" onClick={() => openWhatsApp(done.message, whatsappNumber)} className="btn btn-primary btn-lg w-full mt-6"><BrandIcon name="whatsapp" /> Send on WhatsApp</button>
          <p className="text-sm mt-4">Your reference: <b>{done.ref}</b></p>
          <button type="button" onClick={close} className="btn btn-ghost btn-sm mt-5">Close</button>
        </div>
      ) : mode === null ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {([
            ['event', 'calendar', 'An event', 'Wedding, birthday, school day, launch, temple function'],
            ['service', 'layers', 'A service', 'Editing, videos, posters, website, SEO, social media, ads'],
          ] as const).map(([id, icon, name, text]) => (
            <button key={id} type="button" onClick={() => choose(id)} className="choice !flex-col !items-start !p-5 !gap-3">
              <Icon name={icon} className="!w-7 !h-7" />
              <span><span className="block font-display text-xl font-bold">{name}</span><span className="block text-sm font-medium text-muted mt-1.5">{text}</span></span>
            </button>
          ))}
        </div>
      ) : (
        <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="flex items-center gap-3 mb-5">
            <div className="flex gap-1.5 flex-1" aria-hidden>
              {Array.from({ length: last }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-accent' : 'bg-line-strong'}`} />)}
            </div>
            <span className="text-xs font-semibold text-muted">Step {step} of {last}</span>
          </div>

          <div key={`${mode}-${step}`} className="flex flex-col gap-4">
            {mode === 'event' && step === 1 && (
              <div className="grid grid-cols-2 gap-2.5">
                {eventTypes.map((t) => (
                  <button key={t} type="button" aria-pressed={form.eventType === t} onClick={() => { set('eventType', t); setStep(2); }} className="choice">{t}</button>
                ))}
              </div>
            )}
            {mode === 'event' && step === 2 && (
              <>
                <p className="text-sm font-semibold">{form.eventType}</p>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
                  <Field label="Date"><input type="date" min={today()} className="input" value={form.eventDate} onChange={(e) => set('eventDate', e.target.value)} /></Field>
                  <Field label="Start time (optional)"><input type="time" className="input" value={form.eventTime} onChange={(e) => set('eventTime', e.target.value)} /></Field>
                </div>
                <Field label="Venue or town"><input className="input" value={form.place} onChange={(e) => set('place', e.target.value)} placeholder="Hall name, Thanjavur" /></Field>
              </>
            )}
            {mode === 'service' && step === 1 && (
              <>
                <p className="text-sm text-muted -mt-1">Choose one or more.</p>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
                  {options.map((s) => {
                    const on = picked.includes(s);
                    return (
                      <button key={s} type="button" aria-pressed={on} onClick={() => { setPicked(on ? picked.filter((x) => x !== s) : [...picked, s]); setError(''); }} className="choice">
                        {s}{on && <Icon name="check" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {step === last && (
              <>
                {mode === 'service' && <p className="text-sm font-semibold">{picked.join(', ')}</p>}
                {person}
                {mode === 'service' && <Field label="Town or city"><input className="input" autoComplete="address-level2" value={form.place} onChange={(e) => set('place', e.target.value)} /></Field>}
                <details className="rounded-lg border border-line">
                  <summary className="px-4 py-3 text-sm font-bold cursor-pointer">Add more details (optional)</summary>
                  <div className="flex flex-col gap-4 px-4 pb-4">
                    {mode === 'event' ? (
                      <Field label="Budget">
                        <select className="input" value={form.budget} onChange={(e) => set('budget', e.target.value)}>
                          <option value="">Choose a range</option>
                          {BUDGETS.map((b) => <option key={b}>{b}</option>)}
                        </select>
                      </Field>
                    ) : (
                      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
                        <Field label="Company"><input className="input" autoComplete="organization" value={form.company} onChange={(e) => set('company', e.target.value)} /></Field>
                        <Field label="GST number"><input className="input" value={form.gst} onChange={(e) => set('gst', e.target.value)} /></Field>
                      </div>
                    )}
                    {email}{notes}
                  </div>
                </details>
              </>
            )}
          </div>

          <FormError className="mt-4">{error}</FormError>
          <div className="flex justify-between gap-3 mt-6">
            <button type="button" onClick={back} className="btn btn-ghost">Back</button>
            {!(mode === 'event' && step === 1 && !form.eventType) && (
              <button type="submit" disabled={loading} className="btn btn-primary flex-1 sm:flex-none sm:min-w-[180px]">{loading ? 'Sending…' : step === last ? 'Send request' : 'Continue'}</button>
            )}
          </div>
          {step === last && <div className="mt-4"><LegalNote action="sending this" /></div>}
        </form>
      )}
    </Modal>
  );
}
