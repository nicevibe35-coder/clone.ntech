import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { requireViewer } from '@/lib/auth';
import { listPosts } from '@/features/community/queries';
import { PostCard } from '@/features/community/components/PostCard';
import { PostComposer } from '@/features/community/components/PostComposer';

export const metadata: Metadata = { title: 'Community' };

export default async function CommunityPage() {
  const viewer = await requireViewer('/community');
  const posts = await listPosts(viewer.userId);

  return (
    <Container>
      <h1 className="text-3xl font-bold">Community</h1>
      <p className="mt-2 max-w-2xl text-neutral-700">Share progress, ask questions and review other people&apos;s work. Be kind and keep keys and passwords out of posts.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-4">
          {posts.length === 0 ? (
            <EmptyState title="No posts yet.">Be the first to share something.</EmptyState>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} viewerId={viewer.userId} />)
          )}
        </div>
        <aside className="flex flex-col gap-4">
          <Card>
            <h2 className="mb-4 text-lg font-semibold">New post</h2>
            <PostComposer />
          </Card>
        </aside>
      </div>
    </Container>
  );
}
