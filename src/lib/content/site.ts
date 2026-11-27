import { promises as fs } from "node:fs";
import path from "node:path";
import { siteSchema, type SiteSettings } from "./schema";

// Public site reads content/site.json at build time, like the pages.
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";

  const raw = await fs.readFile(path.join(process.cwd(), "content", "site.json"), "utf8");
  return siteSchema.parse(JSON.parse(raw));
}
