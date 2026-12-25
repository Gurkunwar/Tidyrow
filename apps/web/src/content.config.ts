import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { categoryIds } from "./categories";

const base = "../../tools";
const folder = (entry: string) => entry.split("/")[0];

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
