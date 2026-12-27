'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { ActionState } from '@/lib/action-state';
import { getViewer } from '@/lib/auth';
import { failure, friendlyDbMessage, genericFailure } from '@/lib/errors';
import { readField } from '@/lib/forms';
import { createOfflineServerClient } from '@/lib/offline/client';
import { commentSchema, flattenErrors, postSchema, reportSchema } from '@/lib/validation';

const idSchema = z.string().uuid();

// Every action re-checks the signed-in user. Row Level Security is the final check on the data.

export async function createPostAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) return failure('Sign in to post.');

  const parsed = postSchema.safeParse({
    title: readField(formData, 'title'),
    body: readField(formData, 'body'),
    code: readField(formData, 'code'),
  });
  if (!parsed.success) return failure('Check the highlighted fields and try again.', flattenErrors(parsed.error));

  try {
    const supabase = await createOfflineServerClient();
    const { error } = await supabase.from('posts').insert({
      author_id: viewer.userId,
      title: parsed.data.title,
      body: parsed.data.body,
      code: parsed.data.code.trim() === '' ? null : parsed.data.code,
    });
    if (error) return failure(friendlyDbMessage(error));
  } catch (error) {
    return genericFailure('createPost', error);
  }
  revalidatePath('/community');
  return { status: 'success', message: 'Posted.' };
}

export async function toggleLikeAction(formData: FormData): Promise<void> {
  const viewer = await getViewer();
  if (!viewer) redirect('/sign-in?next=/community');

  const postId = idSchema.safeParse(readField(formData, 'postId'));
  if (!postId.success) return;
  const liked = readField(formData, 'liked') === 'yes';

  const supabase = await createOfflineServerClient();
  const result = liked
    ? await supabase.from('post_likes').delete().eq('post_id', postId.data).eq('user_id', viewer.userId)
    : await supabase
        .from('post_likes')
        .upsert({ post_id: postId.data, user_id: viewer.userId }, { onConflict: 'post_id,user_id', ignoreDuplicates: true });
  if (result.error) console.error('[toggleLike]', friendlyDbMessage(result.error));

  revalidatePath('/community');
  revalidatePath(`/community/posts/${postId.data}`);
}

export async function addCommentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) return failure('Sign in to comment.');

  const parsed = commentSchema.safeParse({ postId: readField(formData, 'postId'), body: readField(formData, 'body') });
  if (!parsed.success) return failure('Please fix the highlighted fields.', flattenErrors(parsed.error));

  try {
    const supabase = await createOfflineServerClient();
    const { error } = await supabase.from('comments').insert({
      post_id: parsed.data.postId,
      author_id: viewer.userId,
      body: parsed.data.body,
    });
    if (error) return failure(friendlyDbMessage(error));
  } catch (error) {
    return genericFailure('addComment', error);
  }
  revalidatePath(`/community/posts/${parsed.data.postId}`);
  return { status: 'success', message: 'Comment added.' };
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const viewer = await getViewer();
  if (!viewer) redirect('/sign-in?next=/community');
  const postId = idSchema.safeParse(readField(formData, 'postId'));
  if (!postId.success) return;

  const supabase = await createOfflineServerClient();
  // Only the author (or staff) can delete. Policy enforces this; a refused delete simply removes nothing.
  await supabase.from('comments').delete().eq('post_id', postId.data);
  await supabase.from('post_likes').delete().eq('post_id', postId.data);
  const { error } = await supabase.from('posts').delete().eq('id', postId.data);
  if (error) console.error('[deletePost]', friendlyDbMessage(error));
  revalidatePath('/community');
  redirect('/community');
}

export async function reportAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) return failure('Sign in to report content.');

  const parsed = reportSchema.safeParse({
    kind: readField(formData, 'kind'),
    targetId: readField(formData, 'targetId'),
    reason: readField(formData, 'reason'),
  });
  if (!parsed.success) return failure('Please fix the highlighted fields.', flattenErrors(parsed.error));

  const { kind, targetId, reason } = parsed.data;
  const target =
    kind === 'post' ? { post_id: targetId } : kind === 'comment' ? { comment_id: targetId } : { project_id: targetId };

  try {
    const supabase = await createOfflineServerClient();
    const { error } = await supabase.from('reports').insert({ reporter_id: viewer.userId, reason, ...target });
    if (error) {
      if (error.code === '23505') return { status: 'success', message: 'You have already reported this.' };
      return failure(friendlyDbMessage(error));
    }
  } catch (error) {
    return genericFailure('report', error);
  }
  return { status: 'success', message: 'Thank you. Our moderators will review it.' };
}
