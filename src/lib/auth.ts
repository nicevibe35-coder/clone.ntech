import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createOfflineServerClient } from './offline/client';
import type { Profile, Role } from './types';

export interface Viewer {
  userId: string;
  email: string | undefined;
  profile: Profile | null;
}

// getUser() verifies the session with Supabase. Never trust getSession() on the server.
// cache() dedupes the lookup within a single request.
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createOfflineServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, username, display_name, bio, website, avatar_path, role, created_at')
    .eq('id', data.user.id)
    .maybeSingle();

  return {
    userId: data.user.id,
    email: data.user.email,
    profile: (profile as Profile | null) ?? null,
  };
});

export async function requireViewer(next = '/profile'): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  return viewer;
}

export async function requireRole(allowed: Role[], next: string): Promise<Viewer> {
  const viewer = await requireViewer(next);
  const role = viewer.profile?.role;
  if (!role || !allowed.includes(role)) redirect('/');
  return viewer;
}

export function isStaff(role: Role | undefined): boolean {
  return role === 'moderator' || role === 'admin';
}

// Only allow relative in-app redirects, to prevent open redirects.
export function safeNextPath(value: string | null | undefined, fallback = '/'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return fallback;
  }
  return value;
}
