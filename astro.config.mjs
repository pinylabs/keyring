import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";

// Every page renders on the server, so the search reads the query string and the shortlist reads the visitor's
// session. The adapter keeps the session in the `SESSION` KV binding that wrangler.jsonc declares.
//
// The photos are the site's own copies in src/assets/photos, drawn through astro:assets. `compile` makes WebP at build
// time with Sharp for any page that is prerendered and asks Cloudflare for no image binding, as the site asked for none
// before. A page rendered on the server, as every page here is, serves the copy as it is from the site's own assets,
// which is why each copy is kept at the width its largest place needs. `cloudflare-binding` would resize them on the
// server too, but it needs a Cloudflare Images binding, which Piny's hosting does not give a site today.
export default defineConfig({
	// Every stylesheet is written into its page, so that no request for styles holds back the first paint: measured on a
	// phone with slow 4G, a linked stylesheet held each page's first paint back by 300 to 990 milliseconds.
	build: { inlineStylesheets: "always" },
	// The site's address, which a publish gives a static build; without it the pages name no canonical address and the
	// build writes no sitemap.
	site: process.env.SITE_URL || undefined,
	// The fonts are the @fontsource files that the lockfile installs, served from the site itself through Astro's fonts
	// option: no request to a font service, the first face preloaded, and fallbacks whose metrics match, so text does not move
	// when a face arrives. Each family keeps its licence, the SIL Open Font License; see the README.
	fonts: [
		{
			provider: fontProviders.local(),
			name: "Plus Jakarta Sans",
			cssVariable: "--font-plus-jakarta-sans",
			fallbacks: ["sans-serif"],
			display: "swap",
			options: {
				variants: [
					{ src: ["@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2"], weight: "400 800", style: "normal" },
				],
			},
		},
	],
	output: "server",
	adapter: cloudflare({ imageService: "compile" }),
	vite: {
		plugins: [tailwindcss()],
	},
	devToolbar: { enabled: false },
});
