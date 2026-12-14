import { NextResponse } from 'next/server';
import { vapidPublicKey } from '@/lib/push';

export const dynamic = 'force-dynamic';

// The public half of the VAPID key (safe to share). null = push isn't set up on this server.
export async function GET() {
  return NextResponse.json({ publicKey: vapidPublicKey() });
}
