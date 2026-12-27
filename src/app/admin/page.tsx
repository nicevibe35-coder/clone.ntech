import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { requireRole } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { createOfflineServerClient } from '@/lib/offline/client';
import { resolveReportAction, setHiddenAction } from '@/features/admin/actions';

export const metadata: Metadata = { title: 'Moderation' };

interface ReportRow {
  id: string;
  kind: 'post' | 'comment' | 'project';
  target_id: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  created_at: string;
}

export default async function AdminPage() {
  const viewer = await requireRole(['moderator', 'admin'], '/admin');
  const isAdmin = viewer.profile?.role === 'admin';
  const supabase = await createOfflineServerClient();

  const { data: reports, error } = await supabase
    .from('reports')
    .select('id, post_id, comment_id, project_id, reason, status, created_at')
    .eq('status', 'open')
    .order('created_at', { ascending: true })
    .limit(50);
  if (error) throw new Error(`admin reports: ${error.message}`);

  const queue: ReportRow[] = ((reports ?? []) as { id: string; post_id: string | null; comment_id: string | null; project_id: string | null; reason: string; status: ReportRow['status']; created_at: string }[]).map((r) => {
    const kind: ReportRow['kind'] = r.post_id ? 'post' : r.comment_id ? 'comment' : 'project';
    const target_id = (r.post_id ?? r.comment_id ?? r.project_id) as string;
    return { id: r.id, kind, target_id, reason: r.reason, status: r.status, created_at: r.created_at };
  });

  let auditRows: { id: number; action: string; target_type: string | null; created_at: string }[] = [];
  if (isAdmin) {
    const { data } = await supabase
      .from('audit_log')
      .select('id, action, target_type, created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    auditRows = (data ?? []) as typeof auditRows;
  }

  return (
    <Container>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold">Moderation</h1>
        {isAdmin ? <Link href="/admin/members" className="underline">Manage members</Link> : null}
      </div>
      <p className="mt-2 max-w-2xl text-neutral-700">Review open reports. Hiding content removes it from public view until it is shown again.</p>

      <section aria-labelledby="queue-heading" className="mt-8 flex flex-col gap-4">
        <h2 id="queue-heading" className="text-xl font-semibold">Open reports ({queue.length})</h2>
        {queue.length === 0 ? <EmptyState title="No open reports.">Nothing needs review right now.</EmptyState> : null}
        {queue.map((report) => (
          <Card key={report.id} className="flex flex-col gap-3">
            <p className="text-sm">
              <span className="font-semibold capitalize">{report.kind}</span> · reported {formatDate(report.created_at)}
            </p>
            <p className="whitespace-pre-wrap text-sm">Reason: {report.reason}</p>
            <p className="text-xs text-neutral-600">Target id: {report.target_id}</p>
            <div className="flex flex-wrap gap-2">
              <form action={setHiddenAction}>
                <input type="hidden" name="kind" value={report.kind} />
                <input type="hidden" name="targetId" value={report.target_id} />
                <input type="hidden" name="hidden" value="yes" />
                <Button type="submit" variant="secondary">Hide content</Button>
              </form>
              <form action={resolveReportAction}>
                <input type="hidden" name="reportId" value={report.id} />
                <Button type="submit" name="outcome" value="resolved">Resolve</Button>
              </form>
              <form action={resolveReportAction}>
                <input type="hidden" name="reportId" value={report.id} />
                <Button type="submit" name="outcome" value="dismissed" variant="ghost">Dismiss</Button>
              </form>
            </div>
          </Card>
        ))}
      </section>

      {isAdmin ? (
        <section aria-labelledby="audit-heading" className="mt-12 flex flex-col gap-3">
          <h2 id="audit-heading" className="text-xl font-semibold">Recent audit log</h2>
          {auditRows.length === 0 ? <p className="text-sm text-neutral-700">No entries yet.</p> : null}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-black">
                  <th scope="col" className="py-2 pr-4">When</th>
                  <th scope="col" className="py-2 pr-4">Action</th>
                  <th scope="col" className="py-2">Target</th>
                </tr>
              </thead>
              <tbody>
                {auditRows.map((row) => (
                  <tr key={row.id} className="border-b border-neutral-200">
                    <td className="py-2 pr-4 whitespace-nowrap">{formatDate(row.created_at)}</td>
                    <td className="py-2 pr-4">{row.action}</td>
                    <td className="py-2">{row.target_type ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </Container>
  );
}
