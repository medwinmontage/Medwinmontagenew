import 'server-only';
import { prisma } from './prisma';
import { canonicalPhone, isIndianMobile } from './phone';
import { checkCode, sendCode, smsEnabled } from './otpSms';

// Limits live in the database, because on Vercel each server keeps its own memory.
// They stop strangers from flooding a phone with codes or spending the SMS balance.
const MINUTE = 60_000, DAY = 24 * 60 * MINUTE;
const VALID = 10 * MINUTE, GAP = MINUTE, TRIES = 5;
const PER_PHONE_DAY = 5, PER_IP_HOUR = 10, PER_SITE_DAY = Number(process.env.SMS_DAILY_LIMIT || 200);

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string; status: number };
const no = (error: string, status = 400): { ok: false; error: string; status: number } => ({ ok: false, error, status });

export async function requestCode(rawPhone: string, ip: string): Promise<Result<{ phone: string; wait: number }>> {
  const phone = canonicalPhone(rawPhone);
  if (!phone || !isIndianMobile(phone)) {
    return no(rawPhone.trim().startsWith('+') && phone ? 'Codes can be sent to Indian mobile numbers only. Use Google or email instead.' : 'Enter your 10-digit mobile number.');
  }
  if (!smsEnabled()) return no('Phone sign-in is not switched on yet. Use Google or email for now.', 503);
  const now = Date.now(), since = (ms: number) => ({ gte: new Date(now - ms) });
  // Written first and counted after, so several requests at the same moment are all counted.
  const row = await prisma.phoneCode.create({ data: { phone, ip, expiresAt: new Date(now + VALID) } });
  const others = { id: { not: row.id } };
  const [recent, today, fromIp, site] = await Promise.all([
    prisma.phoneCode.count({ where: { ...others, phone, createdAt: since(GAP) } }),
    prisma.phoneCode.count({ where: { ...others, phone, createdAt: since(DAY) } }),
    prisma.phoneCode.count({ where: { ...others, ip, createdAt: since(60 * MINUTE) } }),
    prisma.phoneCode.count({ where: { ...others, createdAt: since(DAY) } }),
  ]);
  const refuse = async (error: string, status: number) => { await prisma.phoneCode.delete({ where: { id: row.id } }); return no(error, status); };
  if (recent) return refuse('A code was just sent. Wait a minute before asking for another.', 429);
  if (today >= PER_PHONE_DAY || fromIp >= PER_IP_HOUR) return refuse('Too many codes were requested. Try again later, or use Google or email.', 429);
  if (site >= PER_SITE_DAY) { console.error('[sms] daily limit reached'); return refuse('Codes cannot be sent right now. Use Google or email for now.', 503); }

  if (!(await sendCode(phone))) {
    await prisma.phoneCode.update({ where: { id: row.id }, data: { usedAt: new Date() } });
    return no('The code could not be sent. Check the number and try again in a minute.', 502);
  }
  return { ok: true, phone, wait: GAP / 1000 };
}

/** Checks a code. Each one works once, for ten minutes, with five tries. */
export async function confirmCode(rawPhone: string, code: string): Promise<Result<{ phone: string }>> {
  const phone = canonicalPhone(rawPhone);
  if (!phone || !/^\d{4,8}$/.test(code)) return no('Enter the code from the SMS.');
  if (!smsEnabled()) return no('Phone sign-in is not switched on yet.', 503);
  const row = await prisma.phoneCode.findFirst({ where: { phone, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: 'desc' } });
  if (!row) return no('That code has expired. Ask for a new one.');
  // Counted before checking, in one step, so several guesses at the same moment cannot slip past the limit.
  const { count } = await prisma.phoneCode.updateMany({ where: { id: row.id, usedAt: null, attempts: { lt: TRIES } }, data: { attempts: { increment: 1 } } });
  if (count === 0) return no('Too many wrong tries. Ask for a new code.', 429);
  const result = await checkCode(phone, code);
  if (result === 'down') return no('The code could not be checked just now. Try again in a moment.', 502);
  if (result === 'wrong') return no('That code is not right. Check the SMS and try again.');
  const used = await prisma.phoneCode.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: new Date() } });
  return used.count === 1 ? { ok: true, phone } : no('That code was already used. Ask for a new one.');
}
