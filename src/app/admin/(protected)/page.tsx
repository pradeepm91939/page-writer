import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { listPageFiles } from "@/lib/github/content";

export default async function AdminHome() {
  await requireAdmin();
  const pages = await listPageFiles();

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Pages</h1>
      <ul className="divide-y rounded-lg border bg-white">
        {pages.map((name) => (
          <li key={name} className="flex items-center justify-between px-4 py-3">
            <span className="font-mono text-sm">{name}.json</span>
            <Link href={`/admin/edit/${name}`} className="text-sm text-blue-600 hover:underline">
              Edit
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
