import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { categoryIds } from "./categories";

const base = "../../tools";
const folder = (entry: string) => entry.split("/")[0];

/** A small table for the home page: headings first, then up to 3 rows. */
const example = z.array(z.array(z.string()).min(1).max(3)).min(2).max(4);

const tools = defineCollection({
	loader: glob({
		base,
		pattern: "*/tool.json",
		generateId: ({ entry, data }) => {
			const slug = folder(entry);
			if (data.id !== slug) {
				throw new Error(
					`tools/${entry}: id "${data.id}" must match its folder "${slug}"`,
				);
			}
			return slug;
		},
	}),
	// ponytail: basic shape only; TR-88 adds the full manifest schema (inputs, params, op options)
	schema: z.object({
		title: z.string().min(1),
		/** Short page heading and one-line promise; `title` stays the search title. */
		heading: z.string().min(1),
		lead: z.string().min(1),
		/** For lists and search: the problem in the visitor's words, and one plain line. */
		problem: z.string().min(1),
		summary: z.string().min(1).max(60),
		/** SVG path data on a 24px grid, drawn with a 2px line. */
		icon: z.string().min(1),
		example: z.object({ before: example, after: example }).optional(),
		category: z.enum(categoryIds),
		steps: z.array(z.looseObject({ op: z.string() })).min(1),
		tier: z.enum(["free", "paid"]),
		seo: z.object({
			keywords: z.array(z.string()).min(1),
			faq: z.literal("faq.md"),
		}),
	}),
});

const faqs = defineCollection({
	loader: glob({
		base,
		pattern: "*/faq.md",
		generateId: ({ entry }) => folder(entry),
	}),
});

export const collections = { tools, faqs };
