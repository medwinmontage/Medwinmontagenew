'use client';
import Icon from './Icon';
import BrandIcon from './BrandIcon';
import { useModals } from './ModalContext';
import { telHref, whatsappHref } from '@/lib/links';

/** Always within thumb reach on phones and tablets: call, WhatsApp, book. */
export default function PhoneBar({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const { openBook } = useModals();
  return (
    <nav aria-label="Contact" className="phone-bar lg:hidden">
      <a href={telHref(phone) || '/contact'}><Icon name="phone" /> Call</a>
      <a href={whatsappHref(whatsapp) || '/contact'} target="_blank" rel="noopener noreferrer"><BrandIcon name="whatsapp" /> WhatsApp</a>
      <button type="button" onClick={() => openBook()}>Book now</button>
    </nav>
  );
}
