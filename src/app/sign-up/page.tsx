import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { getViewer } from '@/lib/auth';
import { signUpAction } from '@/features/auth/actions';
import { SignUpForm } from '@/features/auth/components/AuthForms';

export const metadata: Metadata = { title: 'Create account' };

export default async function SignUpPage() {
  if (await getViewer()) redirect('/profile');
  return (
    <Container className="max-w-md">
      <h1 className="text-3xl font-bold">Create an account</h1>
      <p className="mt-2 text-sm text-neutral-700">
        By creating an account you agree to our <Link href="/legal/terms" className="underline">Terms</Link> and{' '}
        <Link href="/legal/privacy" className="underline">Privacy Policy</Link>.
      </p>
      <div className="mt-6">
        <Card>
          <SignUpForm action={signUpAction} />
        </Card>
      </div>
      <p className="mt-4 text-sm">
        Already have an account? <Link href="/sign-in" className="underline">Sign in</Link>
      </p>
    </Container>
  );
}
