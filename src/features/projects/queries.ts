import 'server-only';
import { limits } from '@/lib/config';
import { createOfflineServerClient } from '@/lib/offline/client';
import type { AuthorRef, JoinRequest, Project } from '@/lib/types';

type Related<T> = T | T[] | null;
function first<T>(value: Related<T>): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

interface RawProject extends Omit<Project, 'owner'> {
  owner: Related<AuthorRef>;
}

export async function listProjects(page: number): Promise<{ projects: Project[]; hasMore: boolean }> {
  const supabase = await createOfflineServerClient();
  const from = (page - 1) * limits.pageSize;
  const { data, error } = await supabase
    .from('projects')
    .select('id, owner_id, title, summary, stack, status, hidden, created_at, owner:profiles!projects_owner_id_fkey(id, username, display_name, avatar_path)')
    .order('created_at', { ascending: false })
    .range(from, from + limits.pageSize); // one extra row tells us whether another page exists
  if (error) throw new Error(`listProjects: ${error.message}`);

  const rows = (data ?? []) as unknown as RawProject[];
  const hasMore = rows.length > limits.pageSize;
  return {
    projects: rows.slice(0, limits.pageSize).map(normalise),
    hasMore,
  };
}

export async function getProject(id: string): Promise<{ project: Project; joinRequests: JoinRequest[] } | null> {
  const supabase = await createOfflineServerClient();
  const { data, error } = await supabase
    .from('projects')
    .select('id, owner_id, title, summary, stack, status, hidden, created_at, owner:profiles!projects_owner_id_fkey(id, username, display_name, avatar_path)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`getProject: ${error.message}`);
  if (!data) return null;

  const project = normalise(data as unknown as RawProject);
  const { data: requests, error: requestError } = await supabase
    .from('join_requests')
    .select('id, project_id, user_id, message, status, created_at, requester:profiles!join_requests_user_id_fkey(id, username, display_name, avatar_path)')
    .eq('project_id', id)
    .order('created_at', { ascending: true });
  if (requestError) throw new Error(`getProject requests: ${requestError.message}`);

  const joinRequests = ((requests ?? []) as unknown as (Omit<JoinRequest, 'requester'> & { requester: Related<AuthorRef> })[]).map(
    (row) => ({ ...row, requester: first(row.requester) }),
  );
  return { project, joinRequests };
}

export async function myJoinStatus(projectId: string, userId: string) {
  const supabase = await createOfflineServerClient();
  const { data } = await supabase
    .from('join_requests')
    .select('id, status')
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .maybeSingle();
  return (data as { id: string; status: JoinRequest['status'] } | null) ?? null;
}

function normalise(row: RawProject): Project {
  return { ...row, owner: first(row.owner) };
}
