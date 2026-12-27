import 'server-only';
import { createOfflineServerClient } from '@/lib/offline/client';
import type { Exercise, Lesson, Track } from '@/lib/types';

// Queries run with the visitor's own session, so Row Level Security decides what is visible.
// Draft and archived content is hidden from visitors by policy, not by this code.

export async function listTracks(): Promise<Track[]> {
  const supabase = await createOfflineServerClient();
  const { data, error } = await supabase
    .from('tracks')
    .select('id, slug, title, summary, level, position, status')
    .order('position', { ascending: true });
  if (error) throw new Error(`listTracks: ${error.message}`);
  return (data ?? []) as unknown as Track[];
}

export async function getTrackBySlug(slug: string): Promise<{ track: Track; lessons: Lesson[] } | null> {
  const supabase = await createOfflineServerClient();
  const { data: track, error } = await supabase
    .from('tracks')
    .select('id, slug, title, summary, level, position, status')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw new Error(`getTrackBySlug: ${error.message}`);
  if (!track) return null;

  const { data: lessons, error: lessonError } = await supabase
    .from('lessons')
    .select('id, track_id, slug, title, body_md, minutes, position, status')
    .eq('track_id', (track as unknown as Track).id)
    .order('position', { ascending: true });
  if (lessonError) throw new Error(`getTrackBySlug lessons: ${lessonError.message}`);

  return { track: track as unknown as Track, lessons: (lessons ?? []) as unknown as Lesson[] };
}

export async function getLessonPage(trackSlug: string, lessonSlug: string) {
  const found = await getTrackBySlug(trackSlug);
  if (!found) return null;
  const lesson = found.lessons.find((item) => item.slug === lessonSlug);
  if (!lesson) return null;

  const supabase = await createOfflineServerClient();
  const { data: exercises, error } = await supabase
    .from('exercises')
    .select('id, lesson_id, title, prompt_md, starter_code, language, position, practice_check')
    .eq('lesson_id', lesson.id)
    .order('position', { ascending: true });
  if (error) throw new Error(`getLessonPage exercises: ${error.message}`);

  const index = found.lessons.findIndex((item) => item.id === lesson.id);
  return {
    track: found.track,
    lesson,
    exercises: (exercises ?? []) as unknown as Exercise[],
    previous: index > 0 ? found.lessons[index - 1] ?? null : null,
    next: index < found.lessons.length - 1 ? found.lessons[index + 1] ?? null : null,
    lessons: found.lessons,
  };
}

// Completed lesson ids for one user. Empty when nobody is signed in.
export async function completedLessonIds(userId: string | null): Promise<Set<string>> {
  if (!userId) return new Set();
  const supabase = await createOfflineServerClient();
  const { data, error } = await supabase.from('lesson_progress').select('lesson_id').eq('user_id', userId);
  if (error) throw new Error(`completedLessonIds: ${error.message}`);
  return new Set(((data ?? []) as unknown as { lesson_id: string }[]).map((row) => row.lesson_id));
}
