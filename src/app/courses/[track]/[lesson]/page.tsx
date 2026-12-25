import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container } from '@/components/layout/Container';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { requireViewer } from '@/lib/auth';
import { getLessonPage, completedLessonIds } from '@/features/courses/queries';
import { setLessonCompletionAction } from '@/features/courses/actions';
import { LessonBody } from '@/features/courses/components/LessonBody';
import { PracticeExercise } from '@/features/exercises/components/PracticeExercise';

type Params = { track: string; lesson: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { track, lesson } = await params;
  await requireViewer(`/courses/${track}/${lesson}`);
  const page = await getLessonPage(track, lesson);
  return { title: page?.lesson.title ?? 'Lesson' };
}

export default async function LessonPage({ params }: { params: Promise<Params> }) {
  const { track, lesson } = await params;
  const viewer = await requireViewer(`/courses/${track}/${lesson}`);
  const page = await getLessonPage(track, lesson);
  if (!page) notFound();

  const done = await completedLessonIds(viewer?.userId ?? null);
  const isDone = done.has(page.lesson.id);

  return (
    <Container className="max-w-3xl">
      <p className="text-sm">
        <Link href={`/courses/${page.track.slug}`} className="underline">{page.track.title}</Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold">{page.lesson.title}</h1>
      <p className="mt-1 text-sm text-neutral-600">{page.lesson.minutes} min read</p>

      <div className="mt-6">
        <LessonBody text={page.lesson.body_md} />
      </div>

      {page.exercises.length > 0 ? (
        <section aria-labelledby="exercises-heading" className="mt-10 flex flex-col gap-6">
          <h2 id="exercises-heading" className="text-2xl font-semibold">Practice</h2>
          {page.exercises.map((exercise) => (
            <Card key={exercise.id} className="flex flex-col gap-4">
              <div>
                <h3 className="text-lg font-semibold">{exercise.title}</h3>
                <p className="mt-1 text-sm text-neutral-700">{exercise.prompt_md}</p>
              </div>
              {!viewer ? (
                <p className="text-sm">
                  <Link href={`/sign-in?next=/courses/${page.track.slug}/${page.lesson.slug}`} className="underline">
                    Sign in
                  </Link>{' '}
                  to save your progress. You can still try the exercise.
                </p>
              ) : null}
              <PracticeExercise exercise={exercise} />
            </Card>
          ))}
        </section>
      ) : null}

      {viewer ? (
        <form action={setLessonCompletionAction} className="mt-10 flex flex-wrap items-center gap-3">
          <input type="hidden" name="lessonId" value={page.lesson.id} />
          <input type="hidden" name="trackSlug" value={page.track.slug} />
          <input type="hidden" name="lessonSlug" value={page.lesson.slug} />
          <input type="hidden" name="completed" value={isDone ? 'no' : 'yes'} />
          <Button type="submit">{isDone ? 'Mark as not complete' : 'Mark lesson complete'}</Button>
          <span className="text-sm">{isDone ? 'You completed this lesson.' : 'Completion is saved to your account.'}</span>
        </form>
      ) : null}

      <nav aria-label="Lesson navigation" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-neutral-300 pt-6">
        {page.previous ? (
          <Link href={`/courses/${page.track.slug}/${page.previous.slug}`} className={buttonClasses('secondary')}>
            ← {page.previous.title}
          </Link>
        ) : <span />}
        {page.next ? (
          <Link href={`/courses/${page.track.slug}/${page.next.slug}`} className={buttonClasses('primary')}>
            {page.next.title} →
          </Link>
        ) : null}
      </nav>
    </Container>
  );
}
