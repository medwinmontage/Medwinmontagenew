import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guarded } from '@/lib/apiGuard';
import { hashPassword } from '@/lib/auth';
import { rateLimit, clientKey } from '@/lib/rateLimit';
import { passwordResetSchema, firstError } from '@/lib/validators';
import { sendMail } from '@/lib/mailer';
import { passwordChangedEmail } from '@/lib/emailTemplates';
import { createNotification } from '@/lib/notifications';
import { findResetAccount, hashCode, sameHash, RESET_MAX_ATTEMPTS } from '@/lib/passwordReset';

// Step 2: the emailed code + a new password. The code is single-use, expires, and is locked after 5 wrong tries.
const BAD = 'That code is incorrect or has expired. Please request a new code.';

export const POST = guarded('password-reset', async (req: NextRequest) => {
  if (!rateLimit(`pw-reset:${clientKey(req)}`, 20, 60 * 60 * 1000).ok) {
    return NextResponse.json({ error: 'Too many attempts — please try again in an hour.' }, { status: 429 });
  }
  const parsed = passwordResetSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { kind, identifier, code, password } = parsed.data;

  const account = await findResetAccount(kind, identifier);
  if (!account) return NextResponse.json({ error: BAD }, { status: 400 });

  const row = await prisma.passwordReset.findFirst({
    where: { kind, accountId: account.id, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!row || row.attempts >= RESET_MAX_ATTEMPTS) return NextResponse.json({ error: BAD }, { status: 400 });

  if (!sameHash(row.codeHash, hashCode(kind, account.id, code))) {
    const updated = await prisma.passwordReset.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
    if (updated.attempts >= RESET_MAX_ATTEMPTS) await prisma.passwordReset.update({ where: { id: row.id }, data: { usedAt: new Date() } });
    return NextResponse.json({ error: BAD }, { status: 400 });
  }

  const data = { passwordHash: await hashPassword(password), passwordChangedAt: new Date() };
  if (kind === 'customer') await prisma.customer.update({ where: { id: account.id }, data });
  else await prisma.crewAccount.update({ where: { id: account.id }, data });
  await prisma.passwordReset.deleteMany({ where: { kind, accountId: account.id } });

  await createNotification({ to: kind, toId: account.id, title: 'Your password was changed', body: 'If this was not you, please contact us right away.', link: kind === 'crew' ? '/crew' : '/account' });
  const mail = await sendMail({ to: account.email, ...passwordChangedEmail({ name: account.name }) });
  if (!mail.ok) console.error(`[password-reset] confirmation email failed: ${mail.error}`);
  return NextResponse.json({ ok: true });
});
