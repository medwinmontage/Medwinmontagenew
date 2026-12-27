import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/session';
import { createSignedVideoUpload, StorageError } from '@/lib/storage';
import { MAX_VIDEO_MB } from '@/lib/media';

const bodySchema = z.object({ ext: z.enum(['mp4', 'webm', 'mov']), size: z.number().int().positive() }).strict();

// Admin only: gives the browser a one-time address to upload one video to.
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Your admin session has ended. Sign in again.' }, { status: 401 });
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose an MP4, MOV or WebM video.' }, { status: 400 });
  if (parsed.data.size > MAX_VIDEO_MB * 1048576) return NextResponse.json({ error: `The video must be ${MAX_VIDEO_MB} MB or smaller.` }, { status: 400 });
  try {
    return NextResponse.json(await createSignedVideoUpload(parsed.data.ext));
  } catch (e) {
    return NextResponse.json({ error: e instanceof StorageError ? e.message : 'The upload could not start. Try again.' }, { status: 503 });
  }
}
