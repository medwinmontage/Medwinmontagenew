import 'server-only';
import { revalidateTag } from 'next/cache';
import { notify, TOPIC_PUBLIC } from './realtime';

/** Public data (cached for speed) is tagged "site". Call this after an admin changes anything visitors can see. */
export const SITE_TAG = 'site';
export async function publicChanged(): Promise<void> {
  try { revalidateTag(SITE_TAG); } catch { /* not inside a request (scripts) */ }
  await notify(TOPIC_PUBLIC);
}
