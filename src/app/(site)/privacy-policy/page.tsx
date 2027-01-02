import PolicyPage, { policyMetadata } from '@/components/site/PolicyPage';

export const generateMetadata = () => policyMetadata('privacy');
export default function Page() { return <PolicyPage policy="privacy" />; }
