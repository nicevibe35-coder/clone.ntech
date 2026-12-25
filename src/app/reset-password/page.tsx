import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { getViewer } from '@/lib/auth';
import { resetPasswordAction } from '@/features/auth/actions';
import { ResetPasswordForm } from '@/features/auth/components/AuthForms';

export const metadata: Metadata = { title: 'Choose a new password' };

// Reached through the email link. The callback route has already created a session.
export default async function ResetPasswordPage() {
  if (!(await getViewer())) redirect('/sign-in?error=link');
  return (
    <Container className="max-w-md">
      <h1 className="text-3xl font-bold">Choose a new password</h1>
      <div className="mt-6">
        <Card>
          <ResetPasswordForm action={resetPasswordAction} />
        </Card>
      </div>
    </Container>
  );
}
