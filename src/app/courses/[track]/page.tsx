import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { requireViewer } from '@/lib/auth';
import { completedLessonIds, getTrackBySlug } from '@/features/courses/queries';

export async function generateMetadata({ params }: { params: Promise<{ track: string }> }): Promise<Metadata> {
  const { track } = await params;
  await requireViewer(`/courses/${track}`);
  const found = await getTrackBySlug(track);
  return { title: found?.track.title ?? 'Course' };
}

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const { track: trackSlug } = await params;
  const viewer = await requireViewer(`/courses/${trackSlug}`);
  const found = await getTrackBySlug(trackSlug);
  if (!found) notFound();

  const done = await completedLessonIds(viewer?.userId ?? null);

  return (
    <Container>
      <p className="text-sm">
        <Link href="/courses" className="underline">All courses</Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold">{found.track.title}</h1>
      <p className="mt-2 max-w-2xl text-neutral-700">{found.track.summary}</p>
      <ol className="mt-8 flex flex-col gap-3">
        {found.lessons.map((lesson, index) => (
          <li key={lesson.id}>
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-neutral-600">
                  Lesson {index + 1} · {lesson.minutes} min
                </p>
                <Link href={`/courses/${found.track.slug}/${lesson.slug}`} className="font-semibold hover:underline">
                  {lesson.title}
                </Link>
              </div>
              <span className="text-sm">{done.has(lesson.id) ? 'Complete' : 'Not started'}</span>
            </Card>
          </li>
        ))}
      </ol>
      {found.lessons.length === 0 ? <p className="mt-6 text-neutral-700">No lessons are published in this course yet.</p> : null}
    </Container>
  );
}
