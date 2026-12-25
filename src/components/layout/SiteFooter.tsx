import Link from 'next/link';
import { siteConfig } from '@/lib/config';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-neutral-300">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-neutral-700">
        <p>© {new Date().getFullYear()} {siteConfig.name}</p>
        <nav aria-label="Legal" className="flex flex-wrap gap-4">
          <Link href="/legal/terms" className="hover:underline">Terms</Link>
          <Link href="/legal/privacy" className="hover:underline">Privacy</Link>
          <Link href="/legal/cookies" className="hover:underline">Cookies</Link>
          <Link href="/legal/acceptable-use" className="hover:underline">Acceptable use</Link>
          <Link href="/contact" className="hover:underline">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}
