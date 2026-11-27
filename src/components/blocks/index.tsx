import Link from "next/link";
import type { Block } from "@/lib/content/schema";

// Alignment classes are spelled out in full so Tailwind picks them up.
const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

const headingClass = {
  1: "text-4xl font-bold tracking-tight md:text-5xl",
  2: "text-3xl font-semibold tracking-tight",
  3: "text-xl font-semibold",
} as const;

const buttonClass = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "border border-current hover:bg-black/5",
} as const;

function HeadingBlock({
  text,
  level,
  align,
}: Extract<Block, { type: "heading" }>["props"]) {
  const className = `${headingClass[level]} ${alignClass[align]}`;
  if (level === 1) return <h1 className={className}>{text}</h1>;
  if (level === 2) return <h2 className={className}>{text}</h2>;
  return <h3 className={className}>{text}</h3>;
}

function TextBlock({ body, align }: Extract<Block, { type: "text" }>["props"]) {
  return (
    <p className={`whitespace-pre-line leading-relaxed ${alignClass[align]}`}>
      {body}
    </p>
  );
}

function ImageBlock({ src, alt }: Extract<Block, { type: "image" }>["props"]) {
  // Plain img for now: works with any URL without remote image config.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className="h-auto w-full rounded-lg object-cover" />;
}

function ButtonBlock({
  label,
  href,
  variant,
  align,
}: Extract<Block, { type: "button" }>["props"]) {
  return (
    <div className={alignClass[align]}>
      <Link
        href={href}
        className={`inline-block rounded-md px-5 py-2.5 font-medium transition-colors ${buttonClass[variant]}`}
      >
        {label}
      </Link>
    </div>
  );
}

export function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "heading":
      return <HeadingBlock {...block.props} />;
    case "text":
      return <TextBlock {...block.props} />;
    case "image":
      return <ImageBlock {...block.props} />;
    case "button":
      return <ButtonBlock {...block.props} />;
    default: {
      // Compile-time check: fails if a block type is added to the schema but not rendered here.
      const unhandled: never = block;
      return unhandled;
    }
  }
}
