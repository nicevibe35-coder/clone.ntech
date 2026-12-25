import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { requireViewer, isStaff } from '@/lib/auth';
import { formatDate, pluralise } from '@/lib/format';
import { getPost } from '@/features/community/queries';
import { deletePostAction, toggleLikeAction } from '@/features/community/actions';
import { CommentForm } from '@/features/community/components/CommentForm';
import { ReportForm } from '@/features/community/components/ReportForm';

export const metadata: Metadata = { title: 'Discussion' };

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await requireViewer(`/community/posts/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const found = await getPost(id, viewer.userId);
  if (!found) notFound();
  const { post, comments } = found;
  const canDelete = viewer.userId === post.author_id || isStaff(viewer.profile?.role);

  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <p className="text-sm">
        <Link href="/community" className="underline">← Back to community</Link>
      </p>
      <div className="mt-4 flex flex-col gap-6">
        <article className="rounded-xl border border-neutral-300 bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-12">
          <header className="border-b border-neutral-200 pb-6 text-center">
            <h1 className="mx-auto max-w-2xl break-words text-3xl font-semibold tracking-tight sm:text-4xl">
              {post.title.slice(0, 120)}
            </h1>
            <p className="mt-4 text-sm text-neutral-600">
              <span className="font-medium text-neutral-900">{post.author?.display_name ?? 'Former member'}</span>
              {post.author ? <span> · @{post.author.username}</span> : null}
              {' · '}
              <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
            </p>
          </header>
          <div className="mx-auto max-w-2xl py-7">
            <p className="whitespace-pre-wrap text-base leading-8 text-neutral-800">{post.body}</p>
            {post.code ? (
              <pre className="mt-6 overflow-x-auto rounded-md border border-neutral-300 bg-neutral-50 p-4 text-sm">
                <code>{post.code}</code>
              </pre>
            ) : null}
          </div>
          <footer className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5 text-sm">
            <form action={toggleLikeAction}>
              <input type="hidden" name="postId" value={post.id} />
              <input type="hidden" name="liked" value={post.liked_by_me ? 'yes' : 'no'} />
              <Button type="submit" variant="secondary" aria-pressed={post.liked_by_me}>
                {post.liked_by_me ? 'Unlike' : 'Like'} · {pluralise(post.like_count, 'like')}
              </Button>
            </form>
            {canDelete ? (
              <form action={deletePostAction}>
                <input type="hidden" name="postId" value={post.id} />
                <ConfirmButton message="This removes the post and its comments. This cannot be undone.">Delete post</ConfirmButton>
              </form>
            ) : null}
          </footer>
        </article>

        <details className="rounded-lg border border-neutral-300 p-4">
          <summary className="cursor-pointer text-sm font-medium">Report this post</summary>
          <div className="mt-4">
            <ReportForm kind="post" targetId={post.id} />
          </div>
        </details>

        <section aria-labelledby="comments-heading" className="flex flex-col gap-4">
          <h2 id="comments-heading" className="text-xl font-semibold">Comments ({comments.length})</h2>
          {comments.length === 0 ? <p className="text-sm text-neutral-700">No comments yet.</p> : null}
          {comments.map((comment) => (
            <Card key={comment.id} className="flex flex-col gap-2">
              <p className="text-sm">
                <span className="font-semibold">{comment.author?.display_name ?? 'Former member'}</span>{' '}
                <time dateTime={comment.created_at} className="text-neutral-600">{formatDate(comment.created_at)}</time>
              </p>
              <p className="whitespace-pre-wrap">{comment.body}</p>
              <details>
                <summary className="cursor-pointer text-xs underline">Report comment</summary>
                <div className="mt-3"><ReportForm kind="comment" targetId={comment.id} /></div>
              </details>
            </Card>
          ))}
          <CommentForm postId={post.id} />
        </section>
      </div>
    </Container>
  );
}
