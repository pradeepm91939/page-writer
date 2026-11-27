import Link from "next/link";
import type { Page, SiteSettings } from "@/lib/content/schema";

// Public header and footer. Navigation lists every published page.
export function SiteHeader({ site, pages }: { site: SiteSettings; pages: Page[] }) {
  const nav = pages.filter((p) => p.path !== "/").sort((a, b) => a.path.localeCompare(b.path));

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          {site.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={site.logo} alt="" className="h-10 w-auto object-contain" />
          )}
          <span className="text-lg font-semibold">{site.name}</span>
        </Link>
        <nav className="flex flex-wrap gap-5 text-sm">
          <Link href="/" className="text-zinc-700 hover:text-zinc-900">
            Home
          </Link>
          {nav.map((page) => (
            <Link key={page.path} href={page.path} className="text-zinc-700 hover:text-zinc-900">
              {page.title}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ site }: { site: SiteSettings }) {
  return (
    <footer className="border-t bg-zinc-50">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-zinc-600">
        <p className="font-medium text-zinc-900">{site.name}</p>
        {site.tagline && <p>{site.tagline}</p>}
      </div>
    </footer>
  );
}
