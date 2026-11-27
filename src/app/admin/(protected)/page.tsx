import { requireAdmin } from "@/lib/auth/admin";
import { getSiteFile, listPageFiles, listRecentContentCommits } from "@/lib/github/content";
import { ButtonLink, Card, PageHeader, StatCard } from "@/components/admin/ui";

export default async function Dashboard() {
  await requireAdmin();
  const [pages, activity, { settings }] = await Promise.all([
    listPageFiles(),
    listRecentContentCommits(8),
    getSiteFile(),
  ]);

  return (
    <>
      <PageHeader
        title={`Welcome to ${settings.name}`}
        description="Manage your pages and site settings. Changes go live after the next deploy."
        action={<ButtonLink href="/">View site</ButtonLink>}
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Pages" value={pages.length} href="/admin/pages" />
        <StatCard label="Logo" value={settings.logo ? "Set" : "Not set"} href="/admin/settings" />
        <StatCard label="Recent changes" value={activity.length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Quick actions">
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/admin/pages">Manage pages</ButtonLink>
            <ButtonLink href="/admin/settings" variant="secondary">
              Site settings
            </ButtonLink>
          </div>
        </Card>

        <Card title="Recent activity">
          {activity.length === 0 ? (
            <p className="text-sm text-zinc-600">No changes yet.</p>
          ) : (
            <ul className="divide-y text-sm">
              {activity.map((item) => (
                <li key={item.url} className="flex items-start justify-between gap-4 py-3">
                  <span className="min-w-0 truncate">{item.message}</span>
                  <span className="shrink-0 text-zinc-500">
                    {item.date ? new Date(item.date).toLocaleDateString("en-GB") : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

// Admin pages depend on the signed-in user, so they block on the server instead of prerendering.
export const instant = false;
