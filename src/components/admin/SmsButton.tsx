import { smsHref, smsNumber } from '@/lib/sms';

/** Opens the admin's Messages app with the text ready, sent from their own SIM. */
export default function SmsButton({ phone, text, label = 'SMS', className = 'btn btn-ghost btn-sm' }: { phone: string; text: string; label?: string; className?: string }) {
  if (!smsNumber(phone)) return null;
  return (
    <a className={className} href={smsHref(phone, text)} title="Opens your Messages app with this text — send from your Jio SIM (+91 63792 80440)">
      {label}
    </a>
  );
}
