// Client-side only — no secrets involved, just building a wa.me deep link.
// Browsers can't silently send WhatsApp messages without the user pressing
// send themselves, so this opens WhatsApp with the message pre-filled,
// which is the maximum browser-safe automation possible.
export const WHATSAPP_NUMBER = '916379280440';

/** `number` is the one set in Admin → Site Settings; the constant above is only the fallback. */
export function openWhatsApp(message: string, number?: string | null) {
  const digits = (number || '').replace(/\D/g, '');
  const url = `https://wa.me/${digits.length >= 10 ? (digits.length === 10 ? `91${digits}` : digits) : WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener');
}

/** One "Label: value" line per answer. Questions left empty are not mentioned. */
const lines = (rows: [string, string | undefined][]) => rows.filter(([, v]) => v && v.trim()).map(([k, v]) => `${k}: ${v}`).join('\n');

export function buildEventWhatsAppMessage(b: {
  eventType: string; eventDate: string; eventTime?: string; location: string;
  budget?: string; notes?: string; name: string; phone: string; email?: string; ref: string;
}) {
  return `Hi Medwin Montage, I want to book an event.\n\n${lines([
    ['Event', b.eventType], ['Date', b.eventDate], ['Time', b.eventTime], ['Place', b.location], ['Budget', b.budget],
    ['Notes', b.notes], ['Name', b.name], ['Phone', b.phone], ['Email', b.email], ['Reference', b.ref],
  ])}`;
}

export function buildServiceWhatsAppMessage(contact: {
  name: string; phone: string; email?: string; location: string; company?: string; gst?: string; notes?: string;
}, categories: string[], ref: string) {
  return `Hi Medwin Montage, I need your help with a project.\n\n${lines([
    ['Services', categories.join(', ')], ['Name', contact.name], ['Phone', contact.phone], ['Email', contact.email], ['Place', contact.location],
    ['Company', contact.company], ['GST', contact.gst], ['Notes', contact.notes], ['Reference', ref],
  ])}`;
}
