import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { buttonClasses } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <Container>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-3 text-neutral-700">The page you asked for does not exist or has moved.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={buttonClasses('primary')}>Go to the home page</Link>
        <Link href="/courses" className={buttonClasses('secondary')}>Browse courses</Link>
      </div>
    </Container>
  );
}
