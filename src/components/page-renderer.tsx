import type { Page } from "@/lib/content/schema";
import { Section } from "@/components/layout/section";

export function PageRenderer({ page }: { page: Page }) {
  return (
    <main className="flex flex-1 flex-col">
      {page.sections.map((section) => (
        <Section key={section.id} section={section} />
      ))}
    </main>
  );
}
