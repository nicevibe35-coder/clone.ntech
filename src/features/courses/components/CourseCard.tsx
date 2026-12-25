import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import type { Track } from '@/lib/types';

export function CourseCard({ track, lessonCount, doneCount }: { track: Track; lessonCount: number; doneCount: number }) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold">
          <Link href={`/courses/${track.slug}`} className="hover:underline">
            {track.title}
          </Link>
        </h2>
        <span className="rounded-full border border-neutral-400 px-2 py-0.5 text-xs capitalize">{track.level}</span>
      </div>
      <p className="text-sm text-neutral-700">{track.summary}</p>
      <p className="text-sm">
        {lessonCount === 0 ? 'No lessons yet' : `${doneCount} of ${lessonCount} lessons complete`}
      </p>
    </Card>
  );
}
