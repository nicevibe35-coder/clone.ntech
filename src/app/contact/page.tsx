import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = { title: 'Contact' };

export default function ContactPage() {
  return (
    <Container className="max-w-2xl">
      <h1 className="text-3xl font-bold">Contact</h1>
      <p className="mt-4 leading-relaxed">
        {siteConfig.contactEmail ? (
          <>Email <a href={`mailto:${siteConfig.contactEmail}`} className="underline">{siteConfig.contactEmail}</a> with questions about your account, content or privacy.</>
        ) : (
          <>No contact email is configured yet. Set NEXT_PUBLIC_CONTACT_EMAIL in your environment file.</>
        )}
      </p>
      <p className="mt-4 text-sm text-neutral-700">To report content, use the report option on the post, comment or project.</p>
    </Container>
  );
}
