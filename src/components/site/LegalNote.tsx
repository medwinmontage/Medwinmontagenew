/** The line under a form's button. Opens in a new tab so nothing typed is lost. */
export default function LegalNote({ action, privacyOnly = false }: { action: string; privacyOnly?: boolean }) {
  const a = (href: string, text: string) => <a href={href} target="_blank" rel="noopener" className="underline font-semibold">{text}</a>;
  return <p className="text-xs text-muted">{privacyOnly
    ? <>By {action}, you agree that we use these details as explained in our {a('/privacy-policy', 'Privacy Policy')}.</>
    : <>By {action}, you agree to our {a('/terms-and-conditions', 'Terms & Conditions')} and {a('/privacy-policy', 'Privacy Policy')}.</>}</p>;
}
