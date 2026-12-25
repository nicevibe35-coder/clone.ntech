import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Card } from '@/components/ui/Card';
import { requireViewer } from '@/lib/auth';
import { createOfflineServerClient } from '@/lib/offline/client';
import { ProfileForm } from '@/features/profile/components/ProfileForm';
import { AvatarForm } from '@/features/profile/components/AvatarForm';
import { signOutAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/format';

export const metadata: Metadata = { title: 'Your profile' };

export default async function ProfilePage() {
  const viewer = await requireViewer('/profile');
  const profile = viewer.profile;
  if (!profile) {
    return (
      <Container>
        <p>Your profile could not be loaded. Please sign out and sign in again.</p>
      </Container>
    );
  }

  const supabase = await createOfflineServerClient();
  const { data: progress } = await supabase.from('lesson_progress').select('lesson_id').eq('user_id', viewer.userId);
  const completed = progress?.length ?? 0;
  const avatarUrl = profile.avatar_path
    ? supabase.storage.from('avatars').getPublicUrl(profile.avatar_path).data.publicUrl
    : null;

  return (
    <Container className="max-w-3xl">
      <h1 className="text-3xl font-bold">Your profile</h1>
      <p className="mt-2 text-sm text-neutral-600">Signed in as {viewer.email} · role: {profile.role}</p>

      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_1.5fr]">
        <Card className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- public Supabase Storage URL, size set in CSS
              <img src={avatarUrl} alt="" className="h-20 w-20 rounded-full border border-neutral-300 object-cover" />
            ) : (
              <div aria-hidden="true" className="flex h-20 w-20 items-center justify-center rounded-full border border-neutral-300 text-2xl">
                {profile.display_name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold">{profile.display_name}</p>
              <p className="text-sm text-neutral-600">@{profile.username}</p>
            </div>
          </div>
          <AvatarForm />
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">Details</h2>
          <ProfileForm profile={profile} />
        </Card>
      </div>

      <section aria-labelledby="progress-heading" className="mt-8">
        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="progress-heading" className="text-lg font-semibold">Learning progress</h2>
            <p className="text-sm text-neutral-700">{completed} lesson{completed === 1 ? '' : 's'} completed.</p>
          </div>
          <Link href="/courses" className="underline">Go to courses</Link>
        </Card>
      </section>

      <form action={signOutAction} className="mt-8">
        <Button type="submit" variant="secondary">Sign out</Button>
      </form>
    </Container>
  );
}
