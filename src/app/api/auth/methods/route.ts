import { NextResponse } from 'next/server';
import { googleEnabled } from '@/lib/googleAuth';
import { smsEnabled } from '@/lib/otpSms';

export const dynamic = 'force-dynamic';

/** Which sign-in buttons to show. On a preview both are shown even before they are switched on. */
export async function GET() {
  const preview = process.env.VERCEL_ENV === 'preview';
  return NextResponse.json({ google: googleEnabled() || preview, phone: smsEnabled() || preview, phoneCheck: smsEnabled() }, { headers: { 'Cache-Control': 'no-store' } });
}
