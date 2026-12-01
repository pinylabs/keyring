import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { features } from "./lib/features.ts";

// Keyring's words and listings. Everything here is sample content about a made-up city: change it in
// src/content/ and the pages follow, with no code to touch.

/** A photo from Unsplash, kept in src/assets/photos and credited in the footer. */
const photos = defineCollection({
	loader: file("src/content/photos.json"),
	schema: ({ image }) => z.object({
		/** The photo's place in the footer's credits. */
		order: z.number(),
		/** The file, relative to photos.json. */
		src: image(),
		alt: z.string(),
		photographer: z.string(),
		profile: z.url(),
		page: z.url(),
	}),
});

/** The city's areas. `view` is the part of the drawn map the area fills: x, y, width and height. */
const areas = defineCollection({
	loader: file("src/content/areas.json"),
	schema: z.object({
		name: z.string(),
		order: z.number(),
		blurb: z.string(),
		view: z.tuple([z.number(), z.number(), z.number(), z.number()]),
	}),
});

/** The homes to rent, one Markdown file each; the body is the home's description. */
const homes = defineCollection({
	loader: glob({ pattern: "*.md", base: "src/content/homes" }),
	schema: z.object({
		title: z.string(),
		area: reference("areas"),
		type: z.enum(["flat", "house"]),
		/** Shown in place of the type where the home is a kind of its own, such as a loft or a studio. */
		label: z.string().optional(),
		beds: z.number().int().min(1),
		baths: z.number().int().min(1),
		/** Rent per calendar month, in pounds. */
		rent: z.number().int().positive(),
		listed: z.coerce.date(),
		available: z.coerce.date().optional(),
		features: z.array(z.enum(features)).default([]),
		photo: reference("photos"),
		badge: z.string().optional(),
		/** Where the home's pin sits on the drawn map. */
		pin: z.tuple([z.number(), z.number()]),
	}),
});

/** The site's own words: the hero, the headings, how it works and the footer. */
const site = defineCollection({
	loader: file("src/content/site.json"),
	schema: z.object({
		name: z.string(),
		city: z.string(),
		title: z.string(),
		description: z.string(),
		hero: z.object({
			heading: z.string(),
			lede: z.string(),
			photo: reference("photos"),
			/** The search the hero's form suggests. */
			search: z.object({
				area: z.string().optional(),
				type: z.string().optional(),
				beds: z.number().optional(),
				max: z.number().optional(),
			}),
		}),
		newHeading: z.string(),
		areasHeading: z.string(),
		how: z.array(z.object({ title: z.string(), text: z.string() })),
		footer: z.string(),
		demoNote: z.string(),
	}),
});

export const collections = { photos, areas, homes, site };
