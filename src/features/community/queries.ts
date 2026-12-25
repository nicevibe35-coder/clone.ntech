import 'server-only';
import { limits } from '@/lib/config';
import { createOfflineServerClient } from '@/lib/offline/client';
import type { AuthorRef, Comment, Post } from '@/lib/types';

interface RawPost {
  id: string;
  author_id: string;
  title: string;
  body: string;
  code: string | null;
  hidden: boolean;
  created_at: string;
  author: AuthorRef | AuthorRef[] | null;
}

// Supabase returns a single related row as an object; normalise it to one shape.
function first<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value;
}

export async function listPosts(viewerId: string | null): Promise<Post[]> {
  const supabase = await createOfflineServerClient();
  const { data, error } = await supabase
    .from('posts')
    .select('id, author_id, title, body, code, hidden, created_at, author:profiles!posts_author_id_fkey(id, username, display_name, avatar_path)')
    .order('created_at', { ascending: false })
    .limit(limits.pageSize);
  if (error) throw new Error(`listPosts: ${error.message}`);

  const rows = (data ?? []) as unknown as RawPost[];
  return attachLikes(rows, viewerId);
}

export async function getPost(id: string, viewerId: string | null): Promise<{ post: Post; comments: Comment[] } | null> {
  const supabase = await createOfflineServerClient();
  const { data, error } = await supabase
    .from('posts')
    .select('id, author_id, title, body, code, hidden, created_at, author:profiles!posts_author_id_fkey(id, username, display_name, avatar_path)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`getPost: ${error.message}`);
  if (!data) return null;

  const [post] = await attachLikes([data as unknown as RawPost], viewerId);
  if (!post) return null;

  const { data: comments, error: commentError } = await supabase
    .from('comments')
    .select('id, post_id, author_id, body, hidden, created_at, author:profiles!comments_author_id_fkey(id, username, display_name, avatar_path)')
    .eq('post_id', id)
    .order('created_at', { ascending: true });
  if (commentError) throw new Error(`getPost comments: ${commentError.message}`);

  const normalised = ((comments ?? []) as unknown as (Omit<Comment, 'author'> & { author: AuthorRef | AuthorRef[] | null })[]).map(
    (row) => ({ ...row, author: first(row.author) }),
  );
  return { post, comments: normalised };
}

async function attachLikes(rows: RawPost[], viewerId: string | null): Promise<Post[]> {
  if (rows.length === 0) return [];
  const supabase = await createOfflineServerClient();
  const ids = rows.map((row) => row.id);
  const { data, error } = await supabase.from('post_likes').select('post_id, user_id').in('post_id', ids);
  if (error) throw new Error(`attachLikes: ${error.message}`);

  const counts = new Map<string, number>();
  const mine = new Set<string>();
  for (const like of (data ?? []) as { post_id: string; user_id: string }[]) {
    counts.set(like.post_id, (counts.get(like.post_id) ?? 0) + 1);
    if (viewerId && like.user_id === viewerId) mine.add(like.post_id);
  }

  return rows.map((row) => ({
    id: row.id,
    author_id: row.author_id,
    title: row.title || row.body.split('\n')[0]?.slice(0, 120) || 'Community post',
    body: row.body,
    code: row.code,
    hidden: row.hidden,
    created_at: row.created_at,
    author: first(row.author),
    like_count: counts.get(row.id) ?? 0,
    liked_by_me: mine.has(row.id),
  }));
}
