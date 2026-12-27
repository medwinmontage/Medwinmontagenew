import PageWipe from '@/components/site/PageWipe';

// Re-mounted on every page change, which is what plays the stripe.
export default function Template({ children }: { children: React.ReactNode }) {
  return <><PageWipe />{children}</>;
}
