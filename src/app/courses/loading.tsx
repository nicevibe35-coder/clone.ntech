import { Container } from '@/components/layout/Container';
import { PageSkeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <Container>
      <PageSkeleton rows={4} />
    </Container>
  );
}
