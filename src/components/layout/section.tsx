import type { Section as SectionData } from "@/lib/content/schema";
import { BlockView } from "@/components/blocks";

// Tailwind needs full class names in source, so every value is spelled out.
const paddingClass = {
  none: "py-0",
  sm: "py-8",
  md: "py-16",
  lg: "py-24",
} as const;

const backgroundClass = {
  none: "",
  muted: "bg-zinc-100 text-zinc-900",
  dark: "bg-zinc-900 text-white",
} as const;

// Column span on medium screens and up. Below md, every column is full width.
const spanClass = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
  4: "md:col-span-4",
  5: "md:col-span-5",
  6: "md:col-span-6",
  7: "md:col-span-7",
  8: "md:col-span-8",
  9: "md:col-span-9",
  10: "md:col-span-10",
  11: "md:col-span-11",
  12: "md:col-span-12",
} as const;

export function Section({ section }: { section: SectionData }) {
  return (
    <section
      className={`${paddingClass[section.padding]} ${backgroundClass[section.background]}`}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-12 gap-6 px-4">
        {section.columns.map((column, index) => (
          <div
            key={index}
            className={`col-span-12 ${spanClass[column.span as keyof typeof spanClass]} flex flex-col gap-4`}
          >
            {column.blocks.map((block, blockIndex) => (
              <BlockView key={blockIndex} block={block} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
