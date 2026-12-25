import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDate, pluralise } from '@/lib/format';
import type { Post } from '@/lib/types';
import { toggleLikeAction } from '../actions';

// Server component. Likes are a plain form, so the card works without client JavaScript.
export function PostCard({ post, viewerId }: { post: Post; viewerId: string | null }) {
  const authorName = post.author?.display_name ?? 'Former member';
  return (
    <Card className="flex flex-col gap-3">
      <header className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{authorName}{post.author ? <span className="font-normal text-neutral-600"> @{post.author.username}</span> : null}</span>
        <time dateTime={post.created_at} className="text-neutral-600">{formatDate(post.created_at)}</time>
      </header>
      <h2 className="text-lg font-semibold">
        <Link href={`/community/posts/${post.id}`} className="hover:underline">{post.title}</Link>
      </h2>
      <p className="whitespace-pre-wrap leading-relaxed">{post.body}</p>
      {post.code ? (
        <pre className="overflow-x-auto rounded-md border border-neutral-300 bg-neutral-50 p-3 text-sm">
          <code>{post.code}</code>
        </pre>
      ) : null}
      <footer className="flex flex-wrap items-center gap-4 text-sm">
        {viewerId ? (
          <form action={toggleLikeAction}>
            <input type="hidden" name="postId" value={post.id} />
            <input type="hidden" name="liked" value={post.liked_by_me ? 'yes' : 'no'} />
            <Button type="submit" variant="secondary" aria-pressed={post.liked_by_me}>
              {post.liked_by_me ? 'Unlike' : 'Like'} · {post.like_count}
            </Button>
          </form>
        ) : (
          <span>{pluralise(post.like_count, 'like')}</span>
        )}
        <Link href={`/community/posts/${post.id}`} className="underline">
          View discussion
        </Link>
      </footer>
    </Card>
  );
}
