import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Icon from '@/components/site/Icon';
import { BRAND_MARK, BRAND_NAME, BRAND_TAGLINE } from '@/lib/brand';
import { formatDob, lookupIdCard, telHref, type IdCardResult } from '@/lib/idCard';
import { rateLimit } from '@/lib/rateLimit';

// Scanned from a Medwin Montage ID card's QR. Always fresh (a cancelled card must stop working at once),
// never indexed, and the link is not passed on to other sites.
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Verified ID card · Medwin Montage',
  description: 'Medwin Montage ID card verification.',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: 'no-referrer',
};

export default async function IdCardPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
  const limited = !rateLimit(`id-card:${ip}`, 30, 60_000).ok;
  const card: IdCardResult = limited ? { valid: false, status: 'unavailable' } : await lookupIdCard(code.toLowerCase());

  return (
    <main className="relative min-h-screen px-4 py-10 sm:py-16 overflow-hidden">
      <div className="hero-bg" aria-hidden><div className="light light-a" /></div>
      <div className="relative z-10 mx-auto w-full max-w-md rise">
        <a href="/" className="flex items-center justify-center gap-3 mb-8" aria-label={`${BRAND_NAME} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND_MARK} alt="" width={52} height={52} className="h-[52px] w-[52px] object-contain" />
          <span className="text-left leading-tight">
            <span className="block font-display font-extrabold text-xl tracking-wide text-ink">{BRAND_NAME}</span>
            <span className="block text-[11px] font-semibold text-accent">{BRAND_TAGLINE}</span>
          </span>
        </a>
        {card.valid ? <VerifiedCard card={card} /> : <Problem card={card} limited={limited} />}
        <p className="mt-8 text-center text-xs text-muted">
          Questions about this card? Call <a className="text-accent font-semibold" href="tel:+919487897160">+91 94878 97160</a> or email{' '}
          <a className="text-accent font-semibold" href="mailto:medwinmontage@gmail.com">medwinmontage@gmail.com</a>
        </p>
      </div>
    </main>
  );
}

function VerifiedCard({ card }: { card: Extract<IdCardResult, { valid: true }> }) {
  const d = card.details;
  const initials = card.full_name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <article className="rounded-3xl border border-line bg-card shadow-[var(--glow-md)] overflow-hidden" aria-label={`ID card of ${card.full_name}`}>
      <div className="relative px-6 pt-6 pb-16 text-center" style={{ background: 'linear-gradient(135deg, #0A0806 0%, #2a1406 45%, #FF6A00 100%)' }}>
        <p className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#16a34a] px-3.5 py-1.5 text-sm font-bold text-white shadow">
          <Icon name="check" className="h-4 w-4 shrink-0" /> Verified Medwin Montage {card.role}
        </p>
      </div>
      <div className="relative z-10 -mt-12 flex flex-col items-center px-6 text-center">
        {card.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.photo_url} alt={card.full_name} width={112} height={112} referrerPolicy="no-referrer"
            className="h-28 w-28 rounded-full border-4 border-[color:var(--accent)] bg-card object-cover shadow-lg" />
        ) : (
          <span className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-[color:var(--accent)] bg-card font-display text-3xl font-extrabold text-accent shadow-lg">{initials}</span>
        )}
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink">{card.full_name}</h1>
        <p className="mt-1 text-base font-semibold text-accent">{card.designation || card.role}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="rounded-full border border-line px-3 py-1 font-semibold text-ink">{card.role}</span>
          <span className="rounded-full bg-accent px-3 py-1 font-mono font-bold tracking-wider text-white">{card.id_number}</span>
        </div>
      </div>

      {d ? (
        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-px bg-line border-t border-line">
          <Row label="Phone number" value={d.phone} tel />
          <Row label="Emergency number" value={d.emergency_phone} tel highlight />
          <Row label="Date of birth" value={d.date_of_birth ? formatDob(d.date_of_birth) : null} />
          <Row label="Blood group" value={d.blood_group} highlight />
          <Row label="Father's name" value={d.father_name} />
          <Row label="Mother's name" value={d.mother_name} />
          <Row label="Native place" value={d.native_place} />
          <Row label="Medwin Montage ID" value={card.id_number} />
          <Row label="Home address" value={d.home_address} wide />
        </dl>
      ) : (
        <p className="mt-6 border-t border-line px-6 py-5 text-center text-sm text-muted">
          This person is a verified member of Medwin Montage. Their other details are not shown here.
        </p>
      )}
    </article>
  );
}

function Row({ label, value, tel, highlight, wide }: { label: string; value: string | null; tel?: boolean; highlight?: boolean; wide?: boolean }) {
  return (
    <div className={`bg-card px-5 py-3.5 ${wide ? 'sm:col-span-2' : ''}`}>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</dt>
      <dd className={`mt-0.5 text-[15px] font-semibold ${highlight ? 'text-accent' : 'text-ink'} whitespace-pre-line break-words`}>
        {!value ? '—' : tel ? <a href={telHref(value)} className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-accent"><Icon name="phone" className="h-4 w-4 shrink-0" />{value}</a> : value}
      </dd>
    </div>
  );
}

function Problem({ card, limited }: { card: Extract<IdCardResult, { valid: false }>; limited: boolean }) {
  const text =
    card.status === 'cancelled'
      ? { title: 'This ID card is no longer valid.', body: `Card ${card.id_number ? `${card.id_number} ` : ''}has been cancelled by Medwin Montage. The holder is not currently verified.` }
      : card.status === 'not_found'
        ? { title: 'ID card not found.', body: 'This QR code does not match any Medwin Montage ID card. It may be fake or mistyped.' }
        : limited
          ? { title: 'Too many scans.', body: 'Please wait a minute and scan again.' }
          : { title: 'Could not check this card right now.', body: 'Please try again in a moment.' };
  const bad = card.status === 'cancelled' || card.status === 'not_found';
  return (
    <article className="rounded-3xl border border-line bg-card p-8 text-center shadow-[var(--glow-sm)]" role="alert">
      <span className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl ${bad ? 'bg-[#dc2626] text-white' : 'bg-accent text-white'}`}>
        <Icon name={bad ? 'close' : 'alert'} className="h-7 w-7" />
      </span>
      <h1 className="font-display text-2xl font-extrabold text-ink">{text.title}</h1>
      <p className="mt-3 text-muted">{text.body}</p>
    </article>
  );
}
