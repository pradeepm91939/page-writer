"use server";

import { requireAdmin } from "@/lib/auth/admin";
import { siteSchema, type SiteSettings } from "@/lib/content/schema";
import { ContentConflictError, saveSiteFile, uploadLogo } from "@/lib/github/content";

export type SettingsState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "saved"; sha: string; settings: SiteSettings };

// SVG is left out on purpose: an uploaded SVG can carry scripts that run on your domain.
const LOGO_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const MAX_LOGO_BYTES = 512 * 1024;

export async function saveSettingsAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  await requireAdmin();

  const sha = String(formData.get("sha") ?? "");
  const parsed = siteSchema.safeParse({
    name: String(formData.get("name") ?? "").trim(),
    tagline: String(formData.get("tagline") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    logo: String(formData.get("logo") ?? ""),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues.map((i) => i.message).join("\n") };
  }

  let settings = parsed.data;

  try {
    const file = formData.get("logoFile");
    if (file instanceof File && file.size > 0) {
      const ext = LOGO_TYPES[file.type];
      if (!ext) {
        return { status: "error", message: "Logo must be a PNG, JPG or WebP image." };
      }
      if (file.size > MAX_LOGO_BYTES) {
        return { status: "error", message: "Logo must be 512 KB or smaller." };
      }
      const logo = await uploadLogo({ ext, data: Buffer.from(await file.arrayBuffer()) });
      settings = { ...settings, logo };
    }

    const newSha = await saveSiteFile({ settings, sha });
    return { status: "saved", sha: newSha, settings };
  } catch (err) {
    if (err instanceof ContentConflictError) {
      return { status: "error", message: err.message };
    }
    return { status: "error", message: "Could not save to GitHub. Check the server logs." };
  }
}
