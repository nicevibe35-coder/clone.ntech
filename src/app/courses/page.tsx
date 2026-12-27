import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { requireViewer } from '@/lib/auth';
import { completedLessonIds, listTracks } from '@/features/courses/queries';
import { CourseCard } from '@/features/courses/components/CourseCard';
import { createOfflineServerClient } from '@/lib/offline/client';

export const metadata: Metadata = { title: 'Courses' };

export default async function CoursesPage() {
  const viewer = await requireViewer('/courses');
  const tracks = await listTracks();
  const done = await completedLessonIds(viewer?.userId ?? null);

  const offlineClient = await createOfflineServerClient();
  const { data: lessons } = await offlineClient.from('lessons').select('id, track_id');
  const lessonRows = (lessons ?? []) as unknown as { id: string; track_id: string }[];

  return (
    <Container>
      <h1 className="text-3xl font-bold">Courses</h1>
      <p className="mt-2 max-w-2xl text-neutral-700">Short lessons with practice exercises. Work through one track at a time.</p>
      <div className="mt-8">
        {tracks.length === 0 ? (
          <EmptyState title="No courses are published yet." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {tracks.map((track) => {
              const trackLessons = lessonRows.filter((row) => row.track_id === track.id);
              const doneCount = trackLessons.filter((row) => done.has(row.id)).length;
              return <CourseCard key={track.id} track={track} lessonCount={trackLessons.length} doneCount={doneCount} />;
            })}
          </div>
        )}
      </div>
    </Container>
  );
}
