import PolicyPage, { policyMetadata } from '@/components/site/PolicyPage';

export const generateMetadata = () => policyMetadata('refund');
export default function Page() { return <PolicyPage policy="refund" />; }
