import 'server-only';
import { requireAdmin, requireCustomer, requireCrew } from './session';
import { ADMIN_INBOX } from './notifications';
import type { PushKind } from './push';

/** Who is signed in as `kind` right now? Returns the id push subscriptions are filed under. */
export async function pushAccount(kind: unknown): Promise<{ kind: PushKind; accountId: string } | null> {
  if (kind === 'admin') return (await requireAdmin()) ? { kind, accountId: ADMIN_INBOX } : null;
  if (kind === 'customer') { const c = await requireCustomer(); return c ? { kind, accountId: c.id } : null; }
  if (kind === 'crew') { const c = await requireCrew(); return c ? { kind, accountId: c.id } : null; }
  return null;
}
