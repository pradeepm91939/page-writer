"use server";

import { requireAdmin } from "@/lib/auth/admin";
import { pageSchema } from "@/lib/content/schema";
import { ContentConflictError, isValidPageName, savePageFile } from "@/lib/github/content";

export type SaveState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "saved"; sha: string };

export async function savePageAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  // Server actions are reachable directly, so the admin check runs here too.
  await requireAdmin();

  const name = String(formData.get("name") ?? "");
  const sha = String(formData.get("sha") ?? "");
  const json = String(formData.get("json") ?? "");

  if (!isValidPageName(name)) {
    return { status: "error", message: "Invalid page name." };
  }

  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch (err) {
    return { status: "error", message: `Invalid JSON: ${(err as Error).message}` };
  }

  // Same schema the public site uses, so only valid pages reach the repo.
  const parsed = pageSchema.safeParse(data);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues
        .map((issue) => `${issue.path.join(".") || "page"}: ${issue.message}`)
        .join("\n"),
    };
  }

  try {
    const newSha = await savePageFile({
      name,
      content: JSON.stringify(parsed.data, null, 2) + "\n",
      sha,
    });
    return { status: "saved", sha: newSha };
  } catch (err) {
    if (err instanceof ContentConflictError) {
      return { status: "error", message: err.message };
    }
    return { status: "error", message: "Could not save to GitHub. Check the server logs." };
  }
}
