'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { ActionState } from '@/lib/action-state';
import { getViewer } from '@/lib/auth';
import { failure, friendlyDbMessage, genericFailure } from '@/lib/errors';
import { readField } from '@/lib/forms';
import { createOfflineServerClient } from '@/lib/offline/client';
import { flattenErrors, joinRequestSchema, parseStackList, projectSchema } from '@/lib/validation';

const idSchema = z.string().uuid();

export async function createProjectAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) return failure('Sign in to create a project.');

  const parsed = projectSchema.safeParse({
    title: readField(formData, 'title'),
    summary: readField(formData, 'summary'),
    stack: parseStackList(readField(formData, 'stack')),
  });
  if (!parsed.success) return failure('Please fix the highlighted fields.', flattenErrors(parsed.error));

  let projectId: string;
  try {
    const supabase = await createOfflineServerClient();
    const { data, error } = await supabase
      .from('projects')
      .insert({ owner_id: viewer.userId, ...parsed.data })
      .select('id')
      .single();
    if (error || !data) return failure(friendlyDbMessage(error ?? { message: 'no row' }));
    projectId = (data as { id: string }).id;
  } catch (error) {
    return genericFailure('createProject', error);
  }
  revalidatePath('/projects');
  redirect(`/projects/${projectId}`);
}

export async function requestToJoinAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) return failure('Sign in to request to join.');

  const parsed = joinRequestSchema.safeParse({
    projectId: readField(formData, 'projectId'),
    message: readField(formData, 'message'),
  });
  if (!parsed.success) return failure('Please fix the highlighted fields.', flattenErrors(parsed.error));

  try {
    const supabase = await createOfflineServerClient();
    const { error } = await supabase.from('join_requests').insert({
      project_id: parsed.data.projectId,
      user_id: viewer.userId,
      message: parsed.data.message,
    });
    if (error) {
      if (error.code === '23505') return failure('You have already asked to join this project.');
      return failure(friendlyDbMessage(error));
    }
  } catch (error) {
    return genericFailure('requestToJoin', error);
  }
  revalidatePath(`/projects/${parsed.data.projectId}`);
  return { status: 'success', message: 'Request sent. The owner will reply here.' };
}

// Owner accepts or declines. The policy only lets the project owner change a request.
export async function answerJoinRequestAction(formData: FormData): Promise<void> {
  const viewer = await getViewer();
  if (!viewer) redirect('/sign-in');
  const projectId = idSchema.safeParse(readField(formData, 'projectId'));
  const requestId = idSchema.safeParse(readField(formData, 'requestId'));
  const decision = readField(formData, 'decision');
  if (!projectId.success || !requestId.success || (decision !== 'accepted' && decision !== 'declined')) return;

  const supabase = await createOfflineServerClient();
  const { error } = await supabase
    .from('join_requests')
    .update({ status: decision })
    .eq('id', requestId.data)
    .eq('project_id', projectId.data);
  if (error) console.error('[answerJoinRequest]', friendlyDbMessage(error));
  revalidatePath(`/projects/${projectId.data}`);
}

export async function setProjectStatusAction(formData: FormData): Promise<void> {
  const viewer = await getViewer();
  if (!viewer) redirect('/sign-in');
  const projectId = idSchema.safeParse(readField(formData, 'projectId'));
  const status = readField(formData, 'status');
  if (!projectId.success || (status !== 'open' && status !== 'closed')) return;

  const supabase = await createOfflineServerClient();
  const { error } = await supabase.from('projects').update({ status }).eq('id', projectId.data);
  if (error) console.error('[setProjectStatus]', friendlyDbMessage(error));
  revalidatePath('/projects');
  revalidatePath(`/projects/${projectId.data}`);
}
