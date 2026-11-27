import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white shadow-sm">
      {title && <h2 className="border-b px-5 py-3 text-sm font-semibold">{title}</h2>}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatCard({ label, value, href }: { label: string; value: ReactNode; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-zinc-600">{label}</p>
      <p className="mt-2 truncate text-3xl font-semibold">{value}</p>
    </>
  );
  const className = "block rounded-lg border border-zinc-200 bg-white p-5 shadow-sm";
  return href ? (
    <Link href={href} className={`${className} hover:border-zinc-400`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" }) {
  const styles =
    variant === "primary"
      ? "bg-zinc-900 text-white hover:bg-zinc-700"
      : "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50";
  return (
    <Link href={href} className={`inline-block rounded-md px-4 py-2 text-sm font-medium ${styles}`}>
      {children}
    </Link>
  );
}
