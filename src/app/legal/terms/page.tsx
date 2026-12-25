import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { DraftNotice } from '@/components/legal/DraftNotice';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = { title: 'Terms of use' };

export default function TermsPage() {
  return (
    <Container className="max-w-3xl">
      <h1 className="text-3xl font-bold">Terms of use</h1>
      <div className="mt-6"><DraftNotice /></div>
      <div className="mt-8 flex flex-col gap-4 leading-relaxed">
        <h2 className="text-xl font-semibold">1. Who can use {siteConfig.name}</h2>
        <p>You create an account with a valid email address and a password. You are responsible for keeping your sign-in details private.</p>
        <h2 className="text-xl font-semibold">2. Your content</h2>
        <p>You keep ownership of posts, comments, projects and code you share. You give {siteConfig.name} permission to show that content to other members while it is published on the site.</p>
        <h2 className="text-xl font-semibold">3. Acceptable use</h2>
        <p>Follow the <a href="/legal/acceptable-use" className="underline">Acceptable Use Policy</a>. Moderators may hide content that breaks it.</p>
        <h2 className="text-xl font-semibold">4. Courses and exercises</h2>
        <p>Courses and practice exercises are for learning. Practice checks in the browser are not a guarantee that your code is correct or secure.</p>
        <h2 className="text-xl font-semibold">5. No warranty and liability</h2>
        <p>The service is provided as it is. [To be completed after legal review: warranty disclaimer, liability limits, governing law, dispute process.]</p>
        <h2 className="text-xl font-semibold">6. Changes and contact</h2>
        <p>We may change these terms and will show the updated date here. Contact {siteConfig.contactEmail || '[contact email]'} with questions.</p>
        <p className="text-sm text-neutral-600">Last updated: [date to be set when published]</p>
      </div>
    </Container>
  );
}
