import { z } from "zod";

// Page -> sections (rows) -> columns (12-column grid) -> blocks.
// Stored as JSON in content/pages/*.json.

const align = z.enum(["left", "center", "right"]);

export const blockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("heading"),
    props: z.object({
      text: z.string().min(1),
      level: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2),
      align: align.default("left"),
    }),
  }),
  z.object({
    type: z.literal("text"),
    props: z.object({
      body: z.string().min(1),
      align: align.default("left"),
    }),
  }),
  z.object({
    type: z.literal("image"),
    props: z.object({
      src: z.string().min(1),
      alt: z.string().default(""),
    }),
  }),
  z.object({
    type: z.literal("button"),
    props: z.object({
      label: z.string().min(1),
      href: z.string().min(1),
      variant: z.enum(["primary", "secondary"]).default("primary"),
      align: align.default("left"),
    }),
  }),
]);

export const columnSchema = z.object({
  span: z.number().int().min(1).max(12),
  blocks: z.array(blockSchema),
});

export const sectionSchema = z
  .object({
    id: z.string().min(1),
    padding: z.enum(["none", "sm", "md", "lg"]).default("md"),
    background: z.enum(["none", "muted", "dark"]).default("none"),
    columns: z.array(columnSchema).min(1),
  })
  .refine((s) => s.columns.reduce((sum, c) => sum + c.span, 0) === 12, {
    message: "Column spans in a section must add up to 12",
  });

export const pageSchema = z.object({
  path: z.string().startsWith("/"),
  title: z.string().min(1),
  description: z.string().default(""),
  sections: z.array(sectionSchema),
});

// Site-wide settings, stored in content/site.json. Logo is a public path such as /uploads/logo-123.png.
export const siteSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().default(""),
  description: z.string().default(""),
  logo: z.string().default(""),
});

export type SiteSettings = z.infer<typeof siteSchema>;
export type Block = z.infer<typeof blockSchema>;
export type Column = z.infer<typeof columnSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type Page = z.infer<typeof pageSchema>;
