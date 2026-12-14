import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

/**
 * Sends the site's emails (password-reset codes). Pick ONE provider with environment variables:
 *   SMTP (works with a Gmail "app password", Brevo, Zoho …):  SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
 *   Resend (https://resend.com — needs a verified domain to email customers):  RESEND_API_KEY
 *   MAIL_FROM        optional, e.g.  Medwin Montage <you@gmail.com>   (for Gmail it must be the same address as SMTP_USER)
 *   MAIL_OUTBOX_DIR  testing only: write each email to a file in this folder instead of sending it
 */
export type Mail = { to: string; subject: string; text: string; html: string };
export type MailResult = { ok: true } | { ok: false; error: string };

export function mailMode(): 'file' | 'resend' | 'smtp' | null {
  if (process.env.MAIL_OUTBOX_DIR) return 'file';
  if (process.env.RESEND_API_KEY) return 'resend';
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) return 'smtp';
  return null;
}

function fromAddress(): string {
  return process.env.MAIL_FROM || (process.env.SMTP_USER ? `Medwin Montage <${process.env.SMTP_USER}>` : 'Medwin Montage <onboarding@resend.dev>');
}

export async function sendMail(mail: Mail): Promise<MailResult> {
  const mode = mailMode();
  try {
    if (mode === 'file') {
      const dir = process.env.MAIL_OUTBOX_DIR as string;
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, `${Date.now()}-${crypto.randomBytes(3).toString('hex')}.json`), JSON.stringify({ from: fromAddress(), ...mail }, null, 2));
      return { ok: true };
    }
    if (mode === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: fromAddress(), to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) return { ok: false, error: `Resend answered ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}` };
      return { ok: true };
    }
    if (mode === 'smtp') {
      const nodemailer = await import('nodemailer');
      const port = Number(process.env.SMTP_PORT) || 465;
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST, port, secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
      });
      await transport.sendMail({ from: fromAddress(), to: mail.to, subject: mail.subject, text: mail.text, html: mail.html });
      return { ok: true };
    }
    return { ok: false, error: 'No email provider is configured (set SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY).' };
  } catch (err) {
    return { ok: false, error: String((err as Error)?.message || err).slice(0, 300) };
  }
}
