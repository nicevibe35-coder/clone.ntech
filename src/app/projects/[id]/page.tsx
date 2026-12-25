import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

import { Notice } from '@/components/ui/Alert';
import { requireViewer } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { getProject, myJoinStatus } from '@/features/projects/queries';
import { answerJoinRequestAction, setProjectStatusAction } from '@/features/projects/actions';
import { JoinForm } from '@/features/projects/components/JoinForm';
import { ReportForm } from '@/features/community/components/ReportForm';

export const metadata: Metadata = { title: 'Project' };

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await requireViewer(`/projects/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const found = await getProject(id);
  if (!found) notFound();
  const { project, joinRequests } = found;

  const isOwner = viewer.userId === project.owner_id;
  
  const mine = !isOwner ? await myJoinStatus(project.id, viewer.userId) : null;
  const pending = joinRequests.filter((r) => r.status === 'pending');

  return (
    <Container className="max-w-3xl">
      <p className="text-sm"><Link href="/projects" className="underline">← All projects</Link></p>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-3xl font-bold">{project.title}</h1>
        <span className="rounded-full border border-neutral-400 px-3 py-1 text-sm">{project.status === 'open' ? 'Open to join' : 'Closed'}</span>
      </header>
      <p className="mt-2 text-sm text-neutral-600">
        By {project.owner?.display_name ?? 'Former member'} · {formatDate(project.created_at)}
      </p>

      <div className="mt-6 flex flex-col gap-6">
        <Card>
          <p className="whitespace-pre-wrap leading-relaxed">{project.summary}</p>
          {project.stack.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Stack">
              {project.stack.map((item) => (
                <li key={item} className="rounded-md border border-neutral-300 px-2 py-1 text-sm">{item}</li>
              ))}
            </ul>
          ) : null}
        </Card>

        {!isOwner && project.status === 'open' && !mine ? (
          <Card>
            <h2 className="mb-4 text-lg font-semibold">Request to join</h2>
            <JoinForm projectId={project.id} />
          </Card>
        ) : null}

        {mine ? (
          <Notice>
            Your request is <strong>{mine.status}</strong>.
          </Notice>
        ) : null}

        {isOwner ? (
          <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Join requests ({pending.length} pending)</h2>
            {joinRequests.length === 0 ? <p className="text-sm text-neutral-700">No requests yet.</p> : null}
            {joinRequests.map((request) => (
              <div key={request.id} className="flex flex-col gap-2 border-t border-neutral-200 pt-4">
                <p className="text-sm">
                  <span className="font-semibold">{request.requester?.display_name ?? 'Former member'}</span> · {request.status}
                </p>
                {request.message ? <p className="whitespace-pre-wrap text-sm">{request.message}</p> : null}
                {request.status === 'pending' ? (
                  <div className="flex gap-2">
                    <form action={answerJoinRequestAction}>
                      <input type="hidden" name="projectId" value={project.id} />
                      <input type="hidden" name="requestId" value={request.id} />
                      <Button type="submit" name="decision" value="accepted">Accept</Button>
                    </form>
                    <form action={answerJoinRequestAction}>
                      <input type="hidden" name="projectId" value={project.id} />
                      <input type="hidden" name="requestId" value={request.id} />
                      <Button type="submit" name="decision" value="declined" variant="secondary">Decline</Button>
                    </form>
                  </div>
                ) : null}
              </div>
            ))}
            <form action={setProjectStatusAction} className="flex flex-wrap gap-2 border-t border-neutral-200 pt-4">
              <input type="hidden" name="projectId" value={project.id} />
              <input type="hidden" name="status" value={project.status === 'open' ? 'closed' : 'open'} />
              <Button type="submit" variant="secondary">{project.status === 'open' ? 'Close to new requests' : 'Reopen to requests'}</Button>
            </form>
          </Card>
        ) : null}

        {!isOwner ? (
          <details className="rounded-lg border border-neutral-300 p-4">
            <summary className="cursor-pointer text-sm font-medium">Report this project</summary>
            <div className="mt-4"><ReportForm kind="project" targetId={project.id} /></div>
          </details>
        ) : null}

      </div>
    </Container>
  );
}
