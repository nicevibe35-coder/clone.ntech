'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth';
import { createOfflineServerClient } from '@/lib/offline/client';
import { friendlyDbMessage, logServerError } from '@/lib/errors';
import { readField } from '@/lib/forms';
import { z } from 'zod';

const completionSchema = z.object({
  lessonId: z.string().uuid(),
  trackSlug: z.string().regex(/^[a-z0-9-]{2,60}$/),
  lessonSlug: z.string().regex(/^[a-z0-9-]{2,80}$/),
  completed: z.enum(['yes', 'no']),
});

// Marks a lesson done or not done for the signed-in user. Errors are logged, not shown as raw database text.
export async function setLessonCompletionAction(formData: FormData): Promise<void> {
  const viewer = await getViewer();
  if (!viewer) redirect('/sign-in');

  const parsed = completionSchema.safeParse({
    lessonId: readField(formData, 'lessonId'),
    trackSlug: readField(formData, 'trackSlug'),
    lessonSlug: readField(formData, 'lessonSlug'),
    completed: readField(formData, 'completed'),
  });
  if (!parsed.success) return;

  const { lessonId, trackSlug, lessonSlug, completed } = parsed.data;
  const supabase = await createOfflineServerClient();

  const result =
    completed === 'yes'
      ? await supabase
          .from('lesson_progress')
          .upsert({ user_id: viewer.userId, lesson_id: lessonId }, { onConflict: 'user_id,lesson_id', ignoreDuplicates: true })
      : await supabase.from('lesson_progress').delete().eq('user_id', viewer.userId).eq('lesson_id', lessonId);

  if (result.error) {
    logServerError('setLessonCompletion', new Error(friendlyDbMessage(result.error)));
  }
  revalidatePath(`/courses/${trackSlug}/${lessonSlug}`);
  revalidatePath(`/courses/${trackSlug}`);
  revalidatePath('/courses');
}
