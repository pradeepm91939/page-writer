import { App, RequestError } from "octokit";
import { siteSchema, type SiteSettings } from "@/lib/content/schema";

// Paths inside the content repo.
const PAGES_PATH = "content/pages";
const SITE_PATH = "content/site.json";
const UPLOADS_PATH = "public/uploads";

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

function repo() {
  return { owner: env("GITHUB_CONTENT_OWNER"), repo: env("GITHUB_CONTENT_REPO") };
}

function branch() {
  return process.env.GITHUB_CONTENT_BRANCH ?? "main";
}

// Page names become file names, so keep them to lowercase letters, digits, and dashes.
export function isValidPageName(name: string) {
  return /^[a-z0-9-]+$/.test(name);
}

export class ContentConflictError extends Error {}

// Authenticates as the GitHub App installed on the content repo.
async function githubClient() {
  const app = new App({
    appId: env("GITHUB_APP_ID"),
    // Env files store the key with literal \n sequences; turn them back into newlines.
    privateKey: env("GITHUB_APP_PRIVATE_KEY").replace(/\\n/g, "\n"),
  });
  return app.getInstallationOctokit(Number(env("GITHUB_APP_INSTALLATION_ID")));
}

// Generic helpers ---------------------------------------------------------

// Returns null when the file does not exist.
export async function readRepoFile(filePath: string): Promise<{ content: Buffer; sha: string } | null> {
  const gh = await githubClient();
  try {
    const { data } = await gh.rest.repos.getContent({ ...repo(), path: filePath, ref: branch() });
    if (Array.isArray(data) || data.type !== "file") {
      throw new Error(`${filePath} is not a file`);
    }
    return { content: Buffer.from(data.content, "base64"), sha: data.sha };
  } catch (err) {
    if (err instanceof RequestError && err.status === 404) return null;
    throw err;
  }
}

// `sha` is the blob sha the editor started from. Omit it only when creating a new file.
// If the file changed since then, GitHub rejects the write and we report a conflict.
export async function writeRepoFile(input: {
  filePath: string;
  content: Buffer;
  sha?: string;
  message: string;
}): Promise<string> {
  const gh = await githubClient();
  try {
    const { data } = await gh.rest.repos.createOrUpdateFileContents({
      ...repo(),
      path: input.filePath,
      branch: branch(),
      message: input.message,
      content: input.content.toString("base64"),
      sha: input.sha,
    });
    return data.content?.sha ?? "";
  } catch (err) {
    if (err instanceof RequestError && err.status === 409) {
      throw new ContentConflictError("This file changed since you opened it. Reload and try again.");
    }
    throw err;
  }
}

// Pages --------------------------------------------------------------------

export async function listPageFiles(): Promise<string[]> {
  const gh = await githubClient();
  const { data } = await gh.rest.repos.getContent({
    ...repo(),
    path: PAGES_PATH,
    ref: branch(),
  });
  if (!Array.isArray(data)) throw new Error(`${PAGES_PATH} is not a folder`);

  return data
    .filter((item) => item.type === "file" && item.name.endsWith(".json"))
    .map((item) => item.name.replace(/\.json$/, ""))
    .sort();
}

export async function getPageFile(name: string): Promise<{ content: string; sha: string }> {
  const file = await readRepoFile(`${PAGES_PATH}/${name}.json`);
  if (!file) throw new Error(`${name}.json not found`);
  return { content: file.content.toString("utf8"), sha: file.sha };
}

export async function savePageFile(input: { name: string; content: string; sha: string }) {
  return writeRepoFile({
    filePath: `${PAGES_PATH}/${input.name}.json`,
    content: Buffer.from(input.content, "utf8"),
    sha: input.sha,
    message: `Update page "${input.name}" from admin`,
  });
}

// Site settings -------------------------------------------------------------

export async function getSiteFile(): Promise<{ settings: SiteSettings; sha: string }> {
  const file = await readRepoFile(SITE_PATH);
  if (!file) throw new Error(`${SITE_PATH} not found`);
  return { settings: siteSchema.parse(JSON.parse(file.content.toString("utf8"))), sha: file.sha };
}

export async function saveSiteFile(input: { settings: SiteSettings; sha: string }) {
  return writeRepoFile({
    filePath: SITE_PATH,
    content: Buffer.from(JSON.stringify(input.settings, null, 2) + "\n", "utf8"),
    sha: input.sha,
    message: "Update site settings from admin",
  });
}

// Stores an uploaded logo under public/uploads and returns its public path.
// The file name is timestamped, so there is never an existing sha to match.
export async function uploadLogo(input: { ext: string; data: Buffer }): Promise<string> {
  const name = `logo-${Date.now()}.${input.ext}`;
  await writeRepoFile({
    filePath: `${UPLOADS_PATH}/${name}`,
    content: input.data,
    message: `Upload logo ${name} from admin`,
  });
  return `/uploads/${name}`;
}

// Activity ------------------------------------------------------------------

export type ContentActivity = { message: string; date: string; url: string };

// Recent commits that touched the content folder, for the dashboard.
export async function listRecentContentCommits(limit = 8): Promise<ContentActivity[]> {
  const gh = await githubClient();
  const { data } = await gh.rest.repos.listCommits({
    ...repo(),
    sha: branch(),
    path: "content",
    per_page: limit,
  });
  return data.map((c) => ({
    message: c.commit.message.split("\n")[0],
    date: c.commit.author?.date ?? "",
    url: c.html_url,
  }));
}
