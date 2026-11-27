import { App, RequestError } from "octokit";

// Page JSON lives in this folder of the content repo.
const PAGES_PATH = "content/pages";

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
  const gh = await githubClient();
  const { data } = await gh.rest.repos.getContent({
    ...repo(),
    path: `${PAGES_PATH}/${name}.json`,
    ref: branch(),
  });
  if (Array.isArray(data) || data.type !== "file") {
    throw new Error(`${name}.json is not a file`);
  }
  return {
    content: Buffer.from(data.content, "base64").toString("utf8"),
    sha: data.sha,
  };
}

// Commits the new JSON. `sha` is the blob sha the editor started from; if the file
// changed since then, GitHub rejects the write and we report a conflict.
export async function savePageFile(input: {
  name: string;
  content: string;
  sha: string;
}): Promise<string> {
  const gh = await githubClient();
  try {
    const { data } = await gh.rest.repos.createOrUpdateFileContents({
      ...repo(),
      path: `${PAGES_PATH}/${input.name}.json`,
      branch: branch(),
      message: `Update page "${input.name}" from admin`,
      content: Buffer.from(input.content, "utf8").toString("base64"),
      sha: input.sha,
    });
    return data.content?.sha ?? "";
  } catch (err) {
    if (err instanceof RequestError && err.status === 409) {
      throw new ContentConflictError("This page changed since you opened it. Reload and try again.");
    }
    throw err;
  }
}
