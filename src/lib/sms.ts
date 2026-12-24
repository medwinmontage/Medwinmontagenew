// Tap-to-send SMS from the admin's own phone (Jio SIM +91 63792 80440). Nothing is sent automatically:
// the link opens the phone's Messages app with the text filled in.
const SIGN = '\n\n- Medwin Montage\nCall/WhatsApp: +91 94878 97160';

export function smsNumber(phone: string): string {
  const d = String(phone || '').replace(/\D/g, '');
  if (d.length === 10 && /^[6-9]/.test(d)) return `+91${d}`;
  if (d.length === 12 && d.startsWith('91')) return `+${d}`;
  if (d.length === 11 && d.startsWith('0')) return `+91${d.slice(1)}`;
  return d.length >= 8 ? `+${d}` : '';
}

export const smsHref = (phone: string, text: string) => `sms:${smsNumber(phone)}?&body=${encodeURIComponent(text)}`;
const first = (name: string) => (name || '').trim().split(/\s+/)[0] || 'there';

export function bookingSms(r: { name: string; ref: string; status: string; serviceOrEvent: string; date?: string; time?: string; location?: string }) {
  const what = r.serviceOrEvent || 'request';
  const when = [r.date && `${r.date} ${r.time || ''}`.trim(), r.location].filter(Boolean).join(', ');
  const line: Record<string, string> = {
    Incomplete: `we received your booking for ${what}${when ? ` (${when})` : ''}. We'll call you shortly to confirm the details.`,
    Processing: `your booking for ${what}${when ? ` (${when})` : ''} is confirmed and the work is under way.`,
    Completed: `your ${what} is completed. Thank you for choosing us! We'd love your feedback.`,
    Cancelled: `your booking for ${what} has been cancelled as requested.`,
    Rejected: `sorry, we can't take on your booking for ${what} this time.`,
  };
  return `Hi ${first(r.name)}, ${line[r.status] || line.Incomplete}\nRef: ${r.ref}${SIGN}`;
}

export function crewSms(a: { fullName: string; ref: string; role: string; status: string }) {
  const line: Record<string, string> = {
    New: `thank you for applying to Medwin Montage as ${a.role}. We've received your application and will review it soon.`,
    Reviewing: `we're reviewing your application for ${a.role}. We'll get back to you soon.`,
    Shortlisted: `good news! You're shortlisted for ${a.role}. We'll call you to fix an interview time.`,
    Rejected: `thank you for applying for ${a.role}. We can't move forward this time, but we'll keep your details for future openings.`,
    Hired: `welcome to the Medwin Montage crew as ${a.role}! We'll share your portal login and next steps soon.`,
  };
  return `Hi ${first(a.fullName)}, ${line[a.status] || line.New}\nRef: ${a.ref}${SIGN}`;
}

export function quoteSms(q: { name: string; ref: string; status: string }) {
  const line: Record<string, string> = {
    Requested: 'we received your quote request. We\'ll send you the quotation shortly.',
    Quoted: 'your quotation is ready. Please check your email/WhatsApp and reply to confirm or ask questions.',
    Closed: 'thank you for your interest. Reach out anytime you need us.',
  };
  return `Hi ${first(q.name)}, ${line[q.status] || line.Requested}\nRef: ${q.ref}${SIGN}`;
}
