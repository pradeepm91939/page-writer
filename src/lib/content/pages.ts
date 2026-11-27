import { promises as fs } from "node:fs";
import path from "node:path";
import { pageSchema, type Page } from "./schema";

const PAGES_DIR = path.join(process.cwd(), "content", "pages");

// Reads and validates every page JSON file. Invalid files throw with a Zod error.
// "use cache" lets Next.js prerender pages that read from the file system (cacheComponents is on).
export async function getAllPages(): Promise<Page[]> {
  "use cache";

  const files = (await fs.readdir(PAGES_DIR)).filter((f) => f.endsWith(".json"));

  return Promise.all(
    files.map(async (file) => {
      const raw = await fs.readFile(path.join(PAGES_DIR, file), "utf8");
      return pageSchema.parse(JSON.parse(raw));
    }),
  );
}

export async function getPageByPath(pagePath: string): Promise<Page | null> {
  const pages = await getAllPages();
  return pages.find((p) => p.path === pagePath) ?? null;
}
