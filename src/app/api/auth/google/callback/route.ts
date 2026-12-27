import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { googleEnabled, readFlow, finishFlow, signPending, signInBase, GoogleError, GOOGLE_FLOW_COOKIE, GOOGLE_PENDING_COOKIE, shortCookie } from '@/lib/googleAuth';
import { signInWithGoogle } from '@/lib/customerSignIn';
import { rateLimit, clientKey } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Google sends the visitor back here with ?code=…&state=…  (or ?error=access_denied if they cancelled).
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const base = signInBase(req.nextUrl.origin);
  const flow = await readFlow(req.cookies.get(GOOGLE_FLOW_COOKIE)?.value);
  const next = flow?.next || '/account';
  const finish = (to: string) => {
    const res = NextResponse.redirect(`${base}${to}`, 303);
    res.cookies.delete(GOOGLE_FLOW_COOKIE); // single use
    res.headers.set('Cache-Control', 'no-store');
    return res;
  };
  const fail = (code: string) => finish(`${next}?google_error=${code}`);

  try {
    if (!googleEnabled()) return fail('off');
    if (!rateLimit(`google-callback:${clientKey(req)}`, 30, 10 * 60 * 1000).ok) return fail('busy');
    if (q.get('error')) return fail('cancelled');
    const state = q.get('state') || '', code = q.get('code') || '';
    if (!flow || !state || !same(state, flow.state) || !code) return fail('expired');

    const identity = await finishFlow(code, flow, base);
    const result = await signInWithGoogle(identity);
    if (result === 'signed-in') return finish(next);
    if (result !== 'new') return fail(result);
    // New person: the account also needs a phone number.
    const res = finish('/account/finish');
    res.cookies.set(GOOGLE_PENDING_COOKIE, await signPending({ ...identity, next }), shortCookie(20 * 60));
    return res;
  } catch (e) {
    console.error('[api] google-callback failed:', e instanceof Error ? e.message.slice(0, 300) : e);
    return fail(e instanceof GoogleError && e.code === 'unverified' ? 'unverified' : 'failed');
  }
}
