import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPages, getPageByPath } from "@/lib/content/pages";
import { PageRenderer } from "@/components/page-renderer";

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
  const page = await getPageByPath(toPath(slug));
  if (!page) return {};
  return { title: page.title, description: page.description };
}

export default async function Page({ params }: RouteProps) {
  const { slug } = await params;
  const page = await getPageByPath(toPath(slug));
  if (!page) notFound();
  return <PageRenderer page={page} />;
}
