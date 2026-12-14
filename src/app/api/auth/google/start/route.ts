import { NextRequest, NextResponse } from 'next/server';
import { googleEnabled, startFlow, safeNext, GOOGLE_FLOW_COOKIE, shortCookie, GoogleKind } from '@/lib/googleAuth';
import { rateLimit, clientKey } from '@/lib/rateLimit';
import { guarded } from '@/lib/apiGuard';

export const dynamic = 'force-dynamic';

// GET /api/auth/google/start?kind=customer|crew&next=/account  → redirects to Google's account chooser.
export const GET = guarded('google-start', async (req: NextRequest) => {
  const url = req.nextUrl;
  const kind: GoogleKind = url.searchParams.get('kind') === 'crew' ? 'crew' : 'customer';
  const next = safeNext(url.searchParams.get('next'), kind);
  const back = (code: string) => NextResponse.redirect(new URL(`${next}?google_error=${code}`, url.origin), 303);

  if (!googleEnabled()) return back('off');
  if (!rateLimit(`google-start:${clientKey(req)}`, 20, 10 * 60 * 1000).ok) return back('busy');

  const { url: googleUrl, cookie } = await startFlow(kind, next, url.origin);
  const res = NextResponse.redirect(googleUrl, 303);
  res.cookies.set(GOOGLE_FLOW_COOKIE, cookie, shortCookie(10 * 60));
  res.headers.set('Cache-Control', 'no-store');
  return res;
});
