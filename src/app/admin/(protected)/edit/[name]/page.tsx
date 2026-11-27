import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { getPageFile, isValidPageName } from "@/lib/github/content";
import { PageEditor } from "./editor";

export default async function EditPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  await requireAdmin();
  const { name } = await params;
  if (!isValidPageName(name)) notFound();

  let file: { content: string; sha: string };
  try {
    file = await getPageFile(name);
  } catch {
    notFound();
  }

  // Pretty-print so the editor shows readable JSON.
  const pretty = JSON.stringify(JSON.parse(file.content), null, 2);

  return (
    <section>
      <h1 className="mb-1 text-2xl font-semibold">Edit {name}</h1>
      <p className="mb-4 text-sm text-zinc-600">
        Saving commits the change to GitHub. The public site updates after the next deploy.
      </p>
      <PageEditor name={name} initialJson={pretty} sha={file.sha} />
    </section>
  );
}

// Admin pages depend on the signed-in user, so they block on the server instead of prerendering.
export const instant = false;
