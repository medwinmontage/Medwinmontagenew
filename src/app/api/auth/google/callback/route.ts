import { NextRequest, NextResponse } from 'next/server';
import {
  googleEnabled, readFlow, finishFlow, signPending, GoogleError,
  GOOGLE_FLOW_COOKIE, GOOGLE_PENDING_COOKIE, shortCookie,
} from '@/lib/googleAuth';
import { resolveGoogleAccount } from '@/lib/googleAccounts';
import { rateLimit, clientKey } from '@/lib/rateLimit';
import { timingSafeEqual } from 'crypto';

export const dynamic = 'force-dynamic';

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Google sends the visitor back here with ?code=…&state=…  (or ?error=access_denied if they cancelled).
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const flow = await readFlow(req.cookies.get(GOOGLE_FLOW_COOKIE)?.value);
  const next = flow?.next || '/account';
  const finish = (to: string) => {
    const res = NextResponse.redirect(new URL(to, url.origin), 303);
    res.cookies.delete(GOOGLE_FLOW_COOKIE); // single use
    res.headers.set('Cache-Control', 'no-store');
    return res;
  };
  const fail = (code: string) => finish(`${next}?google_error=${code}`);

  try {
    if (!googleEnabled()) return fail('off');
    if (!rateLimit(`google-callback:${clientKey(req)}`, 30, 10 * 60 * 1000).ok) return fail('busy');
    if (url.searchParams.get('error')) return fail('cancelled');
    const state = url.searchParams.get('state') || '';
    const code = url.searchParams.get('code') || '';
    if (!flow || !state || !same(state, flow.state) || !code) return fail('expired');

    const identity = await finishFlow(code, flow, url.origin);
    const result = await resolveGoogleAccount(identity, flow.kind);
    if (result.status === 'signed-in') return finish(next);
    if (result.status === 'suspended') return fail('suspended');
    if (result.status === 'conflict') return fail('conflict');

    // New person: ask for a phone number to finish creating the account.
    const res = finish(`/auth/google/finish?kind=${flow.kind}`);
    res.cookies.set(GOOGLE_PENDING_COOKIE, await signPending({ ...identity, kind: flow.kind, next }), shortCookie(20 * 60));
    return res;
  } catch (e) {
    const code = e instanceof GoogleError ? (e.code === 'unverified' ? 'unverified' : 'failed') : 'failed';
    console.error('[api] google-callback failed:', e instanceof Error ? e.message.slice(0, 300) : e);
    return fail(code);
  }
}
