import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { listPageFiles } from "@/lib/github/content";
import { Card, PageHeader } from "@/components/admin/ui";

export default async function PagesList() {
  await requireAdmin();
  const pages = await listPageFiles();

  return (
    <>
      <PageHeader title="Pages" description={`${pages.length} page${pages.length === 1 ? "" : "s"} on the site.`} />
      <Card>
        <ul className="divide-y">
          {pages.map((name) => (
            <li key={name} className="flex items-center justify-between py-3">
              <span className="font-mono text-sm">{name}.json</span>
              <Link href={`/admin/edit/${name}`} className="text-sm font-medium text-blue-600 hover:underline">
                Edit
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

// Admin pages depend on the signed-in user, so they block on the server instead of prerendering.
export const instant = false;
