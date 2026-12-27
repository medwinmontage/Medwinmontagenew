import { NextRequest, NextResponse } from 'next/server';
import { googleEnabled, startFlow, safeNext, signInBase, GOOGLE_FLOW_COOKIE, shortCookie } from '@/lib/googleAuth';
import { rateLimit, clientKey } from '@/lib/rateLimit';
import { guarded } from '@/lib/apiGuard';

export const dynamic = 'force-dynamic';

// GET /api/auth/google/start?next=/account → Google's account chooser.
export const GET = guarded('google-start', async (req: NextRequest) => {
  const url = req.nextUrl;
  const next = safeNext(url.searchParams.get('next'));
  const base = signInBase(url.origin);
  // Opened on another address of the site (www, for example): start again on the main one, where Google returns to.
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || url.host;
  if (new URL(base).host !== host && !url.searchParams.has('again')) return NextResponse.redirect(`${base}/api/auth/google/start?again=1&next=${encodeURIComponent(next)}`, 303);

  const back = (code: string) => NextResponse.redirect(`${base}${next}?google_error=${code}`, 303);
  if (!googleEnabled()) return back('off');
  if (!rateLimit(`google-start:${clientKey(req)}`, 20, 10 * 60 * 1000).ok) return back('busy');

  const { url: googleUrl, cookie } = await startFlow(next, base);
  const res = NextResponse.redirect(googleUrl, 303);
  res.cookies.set(GOOGLE_FLOW_COOKIE, cookie, shortCookie(10 * 60));
  res.headers.set('Cache-Control', 'no-store');
  return res;
});
