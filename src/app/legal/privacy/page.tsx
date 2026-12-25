import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { DraftNotice } from '@/components/legal/DraftNotice';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = { title: 'Privacy policy' };

// This describes what the code in this project actually stores. Update it if you add analytics,
// advertising, email providers or other services.
export default function PrivacyPage() {
  return (
    <Container className="max-w-3xl">
      <h1 className="text-3xl font-bold">Privacy policy</h1>
      <div className="mt-6"><DraftNotice /></div>
      <div className="mt-8 flex flex-col gap-4 leading-relaxed">
        <h2 className="text-xl font-semibold">What we store</h2>
        <ul className="list-disc pl-6">
          <li>Account details: email address and a password hash managed by Supabase Auth.</li>
          <li>Profile details you enter: username, display name, bio, website and an optional profile picture.</li>
          <li>Content you post: posts, code snippets, comments, likes, projects and join requests.</li>
          <li>Learning progress: lessons you mark complete.</li>
          <li>Reports you send, and moderation actions taken on them, with an audit log for staff changes.</li>
          <li>A cookie named ntech_consent that records your cookie choices.</li>
        </ul>
        <h2 className="text-xl font-semibold">Why</h2>
        <p>To run your account, show your content, keep you signed in, handle reports and keep the site safe. [Add lawful bases for each purpose after legal review.]</p>
        <h2 className="text-xl font-semibold">Who processes data</h2>
        <p>Supabase hosts the database, authentication and file storage. [Name your hosting provider and any other processors here.]</p>
        <h2 className="text-xl font-semibold">Analytics and advertising</h2>
        <p>This project includes no analytics or advertising network code. Advertising slots show only if the operator enables them and you allow advertising cookies.</p>
        <h2 className="text-xl font-semibold">Your rights</h2>
        <p>Depending on where you live you may be able to access, correct or delete your data. [Describe the exact request process after legal review.] Contact {siteConfig.contactEmail || '[contact email]'}.</p>
        <h2 className="text-xl font-semibold">Retention</h2>
        <p>[Set retention periods for accounts, content, reports and the audit log after legal review.]</p>
      </div>
    </Container>
  );
}
