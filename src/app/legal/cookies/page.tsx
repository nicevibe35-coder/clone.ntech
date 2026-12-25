import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { DraftNotice } from '@/components/legal/DraftNotice';
import { CookieSettingsButton } from '@/features/consent/components/CookieSettingsButton';

export const metadata: Metadata = { title: 'Cookie policy' };

export default function CookiePage() {
  return (
    <Container className="max-w-3xl">
      <h1 className="text-3xl font-bold">Cookie policy</h1>
      <div className="mt-6"><DraftNotice /></div>
      <div className="mt-8 flex flex-col gap-4 leading-relaxed">
        <h2 className="text-xl font-semibold">Essential cookies</h2>
        <p>Supabase session cookies keep you signed in. The ntech_consent cookie remembers your choices. These do not need your consent.</p>
        <h2 className="text-xl font-semibold">Optional cookies</h2>
        <p>Analytics and advertising cookies are off by default. This project sets none of them. If you enable either in future, the consent banner must cover it before it runs.</p>
        <h2 className="text-xl font-semibold">Change your choices</h2>
        <div><CookieSettingsButton /></div>
      </div>
    </Container>
  );
}
