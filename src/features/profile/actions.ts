'use server';
import { revalidatePath } from 'next/cache';
import type { ActionState } from '@/lib/action-state';
import { getViewer } from '@/lib/auth';
import { failure, friendlyDbMessage, genericFailure } from '@/lib/errors';
import { readField, readFile } from '@/lib/forms';
import { createOfflineServerClient } from '@/lib/offline/client';
import { avatarFileProblem, flattenErrors, profileSchema } from '@/lib/validation';

const AVATAR_EXTENSIONS: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) return failure('Sign in to edit your profile.');

  const parsed = profileSchema.safeParse({
    displayName: readField(formData, 'displayName'),
    bio: readField(formData, 'bio'),
    website: readField(formData, 'website'),
  });
  if (!parsed.success) return failure('Please fix the highlighted fields.', flattenErrors(parsed.error));

  try {
    const supabase = await createOfflineServerClient();
    // Role and username are not in this update. The database trigger would refuse a role change anyway.
    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: parsed.data.displayName,
        bio: parsed.data.bio === '' ? null : parsed.data.bio,
        website: parsed.data.website === '' ? null : parsed.data.website,
      })
      .eq('id', viewer.userId);
    if (error) return failure(friendlyDbMessage(error));
  } catch (error) {
    return genericFailure('updateProfile', error);
  }
  revalidatePath('/profile');
  return { status: 'success', message: 'Profile saved.' };
}

export async function uploadAvatarAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  if (!viewer) return failure('Sign in to change your picture.');

  const file = readFile(formData, 'avatar');
  if (!file || file.size === 0) return failure('Choose an image first.', { avatar: 'Choose an image first.' });
  const problem = avatarFileProblem(file);
  if (problem) return failure(problem, { avatar: problem });

  const extension = AVATAR_EXTENSIONS[file.type];
  if (!extension) return failure('Use a PNG, JPEG or WebP image.', { avatar: 'Use a PNG, JPEG or WebP image.' });

  try {
    const supabase = await createOfflineServerClient();
    // Folder name must equal the user's id: the storage policy checks it.
    const path = `${viewer.userId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, {
      contentType: file.type,
      upsert: false,
    });
    if (uploadError) return failure('The upload failed. Please try a different image.');

    const previous = viewer.profile?.avatar_path ?? null;
    const { error } = await supabase.from('profiles').update({ avatar_path: path }).eq('id', viewer.userId);
    if (error) {
      await supabase.storage.from('avatars').remove([path]);
      return failure(friendlyDbMessage(error));
    }
    if (previous) await supabase.storage.from('avatars').remove([previous]);
  } catch (error) {
    return genericFailure('uploadAvatar', error);
  }
  revalidatePath('/profile');
  return { status: 'success', message: 'Picture updated.' };
}
