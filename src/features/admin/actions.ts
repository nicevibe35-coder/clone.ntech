'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getViewer, isStaff } from '@/lib/auth';
import { friendlyDbMessage } from '@/lib/errors';
import { readField } from '@/lib/forms';
import { createOfflineServerClient } from '@/lib/offline/client';
import { roleChangeSchema } from '@/lib/validation';

const idSchema = z.string().uuid();

async function requireStaff() {
  const viewer = await getViewer();
  if (!viewer || !isStaff(viewer.profile?.role)) redirect('/sign-in?next=/admin');
  return viewer;
}

// Hide or show a post, comment or project. Policy allows only staff to change `hidden`.
export async function setHiddenAction(formData: FormData): Promise<void> {
  await requireStaff();
  const kind = readField(formData, 'kind');
  const id = idSchema.safeParse(readField(formData, 'targetId'));
  const hidden = readField(formData, 'hidden') === 'yes';
  const table = kind === 'post' ? 'posts' : kind === 'comment' ? 'comments' : kind === 'project' ? 'projects' : null;
  if (!table || !id.success) return;

  const supabase = await createOfflineServerClient();
  const { error } = await supabase.from(table).update({ hidden }).eq('id', id.data);
  if (error) console.error('[setHidden]', friendlyDbMessage(error));
  revalidatePath('/admin');
  revalidatePath('/community');
  revalidatePath('/projects');
}

export async function resolveReportAction(formData: FormData): Promise<void> {
  const viewer = await requireStaff();
  const id = idSchema.safeParse(readField(formData, 'reportId'));
  const outcome = readField(formData, 'outcome');
  if (!id.success || (outcome !== 'resolved' && outcome !== 'dismissed')) return;

  const supabase = await createOfflineServerClient();
  const { error } = await supabase
    .from('reports')
    .update({ status: outcome, resolved_by: viewer.userId })
    .eq('id', id.data);
  if (error) console.error('[resolveReport]', friendlyDbMessage(error));
  revalidatePath('/admin');
}

// Role changes go through the set_member_role() database function, which checks admin rights
// on the server, blocks removing the last admin, and writes the audit log.
export async function setMemberRoleAction(formData: FormData): Promise<void> {
  const viewer = await getViewer();
  if (!viewer || viewer.profile?.role !== 'admin') redirect('/sign-in?next=/admin/members');

  const parsed = roleChangeSchema.safeParse({ memberId: readField(formData, 'memberId'), role: readField(formData, 'role') });
  if (!parsed.success) return;

  const supabase = await createOfflineServerClient();
  const { error } = await supabase.rpc('set_member_role', { target_id: parsed.data.memberId, new_role: parsed.data.role });
  if (error) console.error('[setMemberRole]', friendlyDbMessage(error));
  revalidatePath('/admin/members');
  revalidatePath('/admin');
}
