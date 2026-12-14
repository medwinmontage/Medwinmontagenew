import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guarded } from '@/lib/apiGuard';
import { rateLimit, clientKey } from '@/lib/rateLimit';
import { passwordRequestSchema, firstError } from '@/lib/validators';
import { sendMail, mailMode } from '@/lib/mailer';
import { resetCodeEmail } from '@/lib/emailTemplates';
import { findResetAccount, newCode, hashCode, RESET_MINUTES, RESET_RESEND_GAP_MS } from '@/lib/passwordReset';

// Step 1 of "forgot password": find the account by email or phone and email a 6-digit code to the address on it.
// The answer is the same whether or not an account matches, so this cannot be used to find out who is registered.
const GENERIC = `If an account matches, we have emailed a 6-digit code to the email address on it. The code is valid for ${RESET_MINUTES} minutes.`;

export const POST = guarded('password-request', async (req: NextRequest) => {
  if (!rateLimit(`pw-req:${clientKey(req)}`, 8, 60 * 60 * 1000).ok) {
    return NextResponse.json({ error: 'Too many requests — please try again in an hour.' }, { status: 429 });
  }
  const parsed = passwordRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { kind, identifier } = parsed.data;

  if (!mailMode()) {
    console.error('[password-request] no email provider configured — set SMTP_* or RESEND_API_KEY (see README).');
    return NextResponse.json({ error: 'Password reset by email is not set up on this site yet. Please contact us on WhatsApp and we will help you.' }, { status: 503 });
  }
  // Per account: at most 4 codes an hour, so nobody can flood someone's inbox.
  if (!rateLimit(`pw-req-id:${kind}:${identifier.toLowerCase()}`, 4, 60 * 60 * 1000).ok) return NextResponse.json({ ok: true, message: GENERIC });

  const account = await findResetAccount(kind, identifier);
  if (account) {
    const recent = await prisma.passwordReset.findFirst({ where: { kind, accountId: account.id, createdAt: { gt: new Date(Date.now() - RESET_RESEND_GAP_MS) } } });
    if (!recent) {
      const code = newCode();
      await prisma.passwordReset.deleteMany({ where: { kind, accountId: account.id } });
      const row = await prisma.passwordReset.create({
        data: { kind, accountId: account.id, codeHash: hashCode(kind, account.id, code), expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000) },
      });
      const sent = await sendMail({ to: account.email, ...resetCodeEmail({ name: account.name, code, minutes: RESET_MINUTES }) });
      if (!sent.ok) {
        await prisma.passwordReset.delete({ where: { id: row.id } }).catch(() => {});
        console.error(`[password-request] email could not be sent: ${sent.error}`);
        return NextResponse.json({ error: 'We could not send the email right now. Please try again in a few minutes, or contact us on WhatsApp.' }, { status: 502 });
      }
    }
  }
  return NextResponse.json({ ok: true, message: GENERIC });
});
