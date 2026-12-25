import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { requireViewer } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { listProjects } from '@/features/projects/queries';

export const metadata: Metadata = { title: 'Projects' };

function parsePage(value: string | undefined): number {
  const n = Number.parseInt(value ?? '1', 10);
  return Number.isFinite(n) && n >= 1 && n < 10000 ? n : 1;
}

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireViewer('/projects');
  const { page: pageParam } = await searchParams;
  const page = parsePage(pageParam);
  const { projects, hasMore } = await listProjects(page);

  return (
    <Container>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="mt-2 max-w-2xl text-neutral-700">Find a project to join, or start your own.</p>
        </div>
        <Link href="/projects/new" className="inline-flex min-h-11 items-center rounded-md border border-black bg-black px-4 text-white">
          New project
        </Link>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {projects.length === 0 ? <EmptyState title="No projects yet.">Start the first one.</EmptyState> : null}
        {projects.map((project) => (
          <Card key={project.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold">
                <Link href={`/projects/${project.id}`} className="underline">{project.title}</Link>
              </h2>
              <span className="rounded-full border border-neutral-400 px-2 py-0.5 text-xs">{project.status === 'open' ? 'Open' : 'Closed'}</span>
            </div>
            <p className="line-clamp-3 text-sm text-neutral-700">{project.summary}</p>
            {project.stack.length > 0 ? <p className="text-xs text-neutral-600">{project.stack.join(' · ')}</p> : null}
            <p className="text-xs text-neutral-600">
              By {project.owner?.display_name ?? 'Former member'} · {formatDate(project.created_at)}
            </p>
          </Card>
        ))}
      </div>

      <nav aria-label="Pagination" className="mt-8 flex items-center justify-between">
        {page > 1 ? (
          <Link href={`/projects?page=${page - 1}`} className="underline">Previous page</Link>
        ) : <span />}
        {hasMore ? (
          <Link href={`/projects?page=${page + 1}`} className="underline">Next page</Link>
        ) : <span />}
      </nav>
    </Container>
  );
}
