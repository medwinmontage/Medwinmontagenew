import { NextRequest, NextResponse } from 'next/server';
import { readPending, GOOGLE_PENDING_COOKIE } from '@/lib/googleAuth';

export const dynamic = 'force-dynamic';

/** What the "finish signing up" page shows: the Google name and email being used. */
export async function GET(req: NextRequest) {
  const p = await readPending(req.cookies.get(GOOGLE_PENDING_COOKIE)?.value);
  const headers = { 'Cache-Control': 'no-store' };
  if (!p) return NextResponse.json({ error: 'Your Google sign-in has expired. Start again.' }, { status: 401, headers });
  return NextResponse.json({ name: p.name, email: p.email, next: p.next }, { headers });
}
