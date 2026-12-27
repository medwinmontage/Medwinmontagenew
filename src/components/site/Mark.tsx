import { MARK_ON_DARK, MARK_ON_LIGHT } from '@/lib/brand';

/** The official M mark: orange on dark, orange and black on light. A logo uploaded in the admin panel replaces both. */
export default function Mark({ logoUrl, className = 'h-10 w-auto' }: { logoUrl?: string; className?: string }) {
  if (logoUrl) return <img src={logoUrl} alt="" className={`${className} object-contain`} />;
  return (
    <>
      <img src={MARK_ON_DARK} alt="" width={160} height={132} className={`${className} on-dark-only`} />
      <img src={MARK_ON_LIGHT} alt="" width={160} height={131} className={`${className} on-light-only`} />
    </>
  );
}
