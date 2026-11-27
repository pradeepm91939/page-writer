import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPages, getPageByPath } from "@/lib/content/pages";
import { getSiteSettings } from "@/lib/content/site";
import { PageRenderer } from "@/components/page-renderer";
import { SiteFooter, SiteHeader } from "@/components/layout/site-header";

type RouteProps = { params: Promise<{ slug?: string[] }> };

// "/" for the home page, "/about" for ["about"].
function toPath(slug?: string[]) {
  return "/" + (slug ?? []).join("/");
}

// Home ("/") is served by the optional catch-all; every other page is pre-rendered.
export async function generateStaticParams() {
  const pages = await getAllPages();
  return pages
    .filter((page) => page.path !== "/")
    .map((page) => ({ slug: page.path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const [page, site] = await Promise.all([getPageByPath(toPath(slug)), getSiteSettings()]);
  if (!page) return {};
  return {
    title: `${page.title} | ${site.name}`,
    description: page.description || site.description,
  };
}

export default async function Page({ params }: RouteProps) {
  const { slug } = await params;
  const [page, site, pages] = await Promise.all([
    getPageByPath(toPath(slug)),
    getSiteSettings(),
    getAllPages(),
  ]);
  if (!page) notFound();

  return (
    <>
      <SiteHeader site={site} pages={pages} />
      <PageRenderer page={page} />
      <SiteFooter site={site} />
    </>
  );
}
