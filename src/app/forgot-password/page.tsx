import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { forgotPasswordAction } from '@/features/auth/actions';
import { ForgotPasswordForm } from '@/features/auth/components/AuthForms';

export const metadata: Metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage() {
  return (
    <Container className="max-w-md">
      <h1 className="text-3xl font-bold">Reset your password</h1>
      <p className="mt-2 text-sm text-neutral-700">Enter your email and we will send a link to choose a new password.</p>
      <div className="mt-6">
        <Card>
          <ForgotPasswordForm action={forgotPasswordAction} />
        </Card>
      </div>
    </Container>
  );
}
