import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth/admin";
import { getSiteFile } from "@/lib/github/content";
import { SignOutButton } from "./sign-out-button";

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const { settings } = await getSiteFile();

  return (
    <div className="flex min-h-screen bg-zinc-100 text-zinc-900">
      <aside className="flex w-60 shrink-0 flex-col bg-zinc-900 text-zinc-200">
        <Link href="/admin" className="flex items-center gap-3 border-b border-zinc-800 px-5 py-5">
          {settings.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.logo} alt="" className="h-8 w-8 rounded bg-white object-contain" />
          )}
          <span className="truncate font-semibold text-white">{settings.name}</span>
        </Link>

        <nav className="flex-1 space-y-1 px-3 py-4 text-sm">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="block rounded-md px-3 py-2 hover:bg-zinc-800 hover:text-white">
              {item.label}
            </Link>
          ))}
          <Link href="/" className="block rounded-md px-3 py-2 hover:bg-zinc-800 hover:text-white">
            View site
          </Link>
        </nav>

        <div className="border-t border-zinc-800 px-5 py-4 text-sm">
          <SignOutButton />
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}

// Admin pages depend on the signed-in user, so they block on the server instead of prerendering.
export const instant = false;
