import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { requireViewer } from '@/lib/auth';
import { ProjectForm } from '@/features/projects/components/ProjectForm';

export const metadata: Metadata = { title: 'New project' };

export default async function NewProjectPage() {
  await requireViewer('/projects/new');
  return (
    <Container className="max-w-2xl">
      <h1 className="text-3xl font-bold">New project</h1>
      <p className="mt-2 text-neutral-700">Describe what you are building and who you need. Do not include secrets or private keys.</p>
      <Card className="mt-8">
        <ProjectForm />
      </Card>
    </Container>
  );
}
