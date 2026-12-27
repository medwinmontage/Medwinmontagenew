import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { deletePublicFile, ownedPublicFile, savePublicFile, sniffType, StorageError, usingSupabaseStorage } from '@/lib/storage';
import { MAX_VIDEO_MB, VIDEO_TYPES } from '@/lib/media';

const unauthorized = () => NextResponse.json({ error: 'Your admin session has ended. Sign in again.' }, { status: 401 });

// Local development only. On the live site the browser uploads straight to storage (see ./sign).
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return unauthorized();
  if (usingSupabaseStorage()) return NextResponse.json({ error: 'Use the upload button on the Portfolio page.' }, { status: 400 });
  const file = (await req.formData().catch(() => null))?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  if (file.size > MAX_VIDEO_MB * 1048576) return NextResponse.json({ error: `The video must be ${MAX_VIDEO_MB} MB or smaller.` }, { status: 400 });
  const buffer = Buffer.from(await file.arrayBuffer());
  const kind = sniffType(buffer);
  if (kind !== 'mp4' && kind !== 'webm' && kind !== 'mov') return NextResponse.json({ error: 'Choose an MP4, MOV or WebM video.' }, { status: 400 });
  try {
    return NextResponse.json({ url: await savePublicFile(buffer, kind, VIDEO_TYPES[kind], 'videos') });
  } catch (e) {
    return NextResponse.json({ error: e instanceof StorageError ? e.message : 'Upload failed' }, { status: 503 });
  }
}

// Clears an upload that was never saved (the admin pressed Cancel). Files used by a saved item are kept.
export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return unauthorized();
  const { urls } = (await req.json().catch(() => ({}))) as { urls?: unknown };
  for (const url of Array.isArray(urls) ? urls.slice(0, 4) : []) {
    const file = typeof url === 'string' ? ownedPublicFile(url) : null;
    if (!file || !/^(videos|posters)\//.test(file.key)) continue;
    const used = await prisma.portfolioItem.count({ where: { OR: [{ videoUrl: url }, { thumbnailUrl: url }] } });
    if (used === 0) await deletePublicFile(url);
  }
  return NextResponse.json({ ok: true });
}
