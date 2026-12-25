import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { DraftNotice } from '@/components/legal/DraftNotice';

export const metadata: Metadata = { title: 'Acceptable use policy' };

export default function AcceptableUsePage() {
  return (
    <Container className="max-w-3xl">
      <h1 className="text-3xl font-bold">Acceptable use policy</h1>
      <div className="mt-6"><DraftNotice /></div>
      <ul className="mt-8 list-disc pl-6 leading-relaxed">
        <li>Do not harass, threaten or abuse other members.</li>
        <li>Do not post passwords, API keys, service-role keys or other secrets.</li>
        <li>Do not share malware, exploits or code meant to attack systems you do not own.</li>
        <li>Do not post content that infringes someone else&apos;s rights or is illegal.</li>
        <li>Do not spam, impersonate people or create accounts to manipulate likes or reports.</li>
        <li>Do not attempt to access other members&apos; data or bypass the site&apos;s security.</li>
      </ul>
      <p className="mt-6 leading-relaxed">Staff may hide content or restrict accounts that break these rules. Report problems with the report button on any post, comment or project.</p>
    </Container>
  );
}
