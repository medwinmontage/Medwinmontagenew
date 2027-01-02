import PolicyPage, { policyMetadata } from '@/components/site/PolicyPage';

export const generateMetadata = () => policyMetadata('terms');
export default function Page() { return <PolicyPage policy="terms" />; }
