import { PageWipe } from '@/components/site/Transitions';

// Re-mounted on every page change, which is what plays the transition.
export default function Template({ children }: { children: React.ReactNode }) {
  return <><PageWipe /><div className="page-in">{children}</div></>;
}
