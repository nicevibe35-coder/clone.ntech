import Link from 'next/link';
import { getViewer, isStaff } from '@/lib/auth';
import { siteConfig } from '@/lib/config';
import { signOutAction } from '@/features/auth/actions';
import { buttonClasses } from '@/components/ui/Button';
import { MobileNavigation } from './MobileNavigation';

export async function SiteHeader() {
  const viewer = await getViewer();
  const staff = isStaff(viewer?.profile?.role);

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-300 bg-white">
      <div className="flex min-h-16 items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <MobileNavigation staff={staff} />
          <Link href="/" className="text-lg font-bold tracking-tight">
            {siteConfig.name}
          </Link>
        </div>
        <nav aria-label="Account" className="flex shrink-0 items-center gap-2 text-sm sm:gap-4">
          {viewer ? (
            <>
              <Link href="/profile" className="max-w-28 truncate hover:underline sm:max-w-none">
                {viewer.profile?.display_name ?? 'Profile'}
              </Link>
              <form action={signOutAction}>
                <button type="submit" className={buttonClasses('ghost', 'px-1 py-1 sm:px-2')}>
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="whitespace-nowrap hover:underline">
                Sign in
              </Link>
              <Link href="/sign-up" className={buttonClasses('primary', 'whitespace-nowrap px-2 py-1.5 sm:px-4')}>
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
