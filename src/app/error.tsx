'use client';
import { useEffect } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';

// Shows a safe message. The real error is not displayed to visitors.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Unhandled page error', error.digest ?? 'no digest');
  }, [error]);

  return (
    <Container>
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-neutral-700">We could not load this page. Try again, or come back later.</p>
      <div className="mt-6">
        <Button onClick={reset}>Try again</Button>
      </div>
    </Container>
  );
}
