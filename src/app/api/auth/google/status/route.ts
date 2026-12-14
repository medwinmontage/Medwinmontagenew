import { NextResponse } from 'next/server';
import { googleEnabled } from '@/lib/googleAuth';

export const dynamic = 'force-dynamic';

/** Tells the login forms whether to show "Continue with Google". */
export async function GET() {
  return NextResponse.json({ enabled: googleEnabled() }, { headers: { 'Cache-Control': 'no-store' } });
}
