import 'server-only';

// Sign-in codes by SMS, through Fast2SMS "Smart OTP". Fast2SMS makes the code, sends it and checks it.
//   FAST2SMS_API_KEY – Fast2SMS panel → Settings → API Key
//   FAST2SMS_OTP_ID  – Fast2SMS panel → Smart OTP (holds the message template and the sender)
// Until both are set, no code can be sent and the button says so.

const API = () => (process.env.FAST2SMS_URL || 'https://www.fast2sms.com/dev/otp').replace(/\/$/, '');
export const smsEnabled = () => Boolean(process.env.FAST2SMS_API_KEY && process.env.FAST2SMS_OTP_ID);

async function call(path: 'send' | 'verify', body: Record<string, string>): Promise<{ ok: boolean; status: number; message: string }> {
  try {
    const res = await fetch(`${API()}/${path}`, {
      method: 'POST',
      headers: { Authorization: process.env.FAST2SMS_API_KEY!, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(12_000), cache: 'no-store',
    });
    const data = (await res.json().catch(() => null)) as { return?: boolean; message?: string | string[] } | null;
    return { ok: res.ok && data?.return === true, status: res.status, message: String(data?.message ?? '') };
  } catch (e) {
    return { ok: false, status: 0, message: e instanceof Error ? e.message : 'network' };
  }
}

/** `mobile` is a 10-digit Indian number. */
export async function sendCode(mobile: string): Promise<boolean> {
  const r = await call('send', { otp_id: process.env.FAST2SMS_OTP_ID!, mobile });
  if (!r.ok) console.error('[sms] code not sent', r.status, r.message.slice(0, 200)); // never logs the number
  return r.ok;
}

export async function checkCode(mobile: string, otp: string): Promise<'ok' | 'wrong' | 'down'> {
  const r = await call('verify', { mobile, otp });
  if (r.ok) return 'ok';
  if (r.status === 400 || r.status === 404 || r.status === 200) return 'wrong';
  console.error('[sms] code not checked', r.status, r.message.slice(0, 200));
  return 'down';
}
