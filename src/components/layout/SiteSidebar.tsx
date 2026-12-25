import Link from 'next/link';
import { getViewer, isStaff } from '@/lib/auth';
import { siteNavigationLinks } from './site-navigation-links';

export async function SiteSidebar() {
  const viewer = await getViewer();
  const staff = isStaff(viewer?.profile?.role);

  return (
    <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-56 shrink-0 flex-col border-r border-neutral-300 bg-white px-3 py-6 lg:flex">
      <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Learn and connect
      </p>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {siteNavigationLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-neutral-100"
          >
            {link.label}
          </Link>
        ))}
        {staff ? (
          <Link href="/admin" className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-neutral-100">
            Admin
          </Link>
        ) : null}
      </nav>
    </aside>
  );
}
