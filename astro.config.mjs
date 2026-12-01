import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Every page renders on the server, so the search reads the query string and the shortlist reads the visitor's
// session. The adapter keeps the session in the `SESSION` KV binding that wrangler.jsonc declares.
//
// The photos are the site's own copies in src/assets/photos, drawn through astro:assets. `compile` makes WebP at build
// time with Sharp for any page that is prerendered and asks Cloudflare for no image binding, as the site asked for none
// before. A page rendered on the server, as every page here is, serves the copy as it is from the site's own assets,
// which is why each copy is kept at the width its largest place needs. `cloudflare-binding` would resize them on the
// server too, but it needs a Cloudflare Images binding, which Piny's hosting does not give a site today.
export default defineConfig({
	output: "server",
	adapter: cloudflare({ imageService: "compile" }),
	vite: {
		plugins: [tailwindcss()],
	},
	devToolbar: { enabled: false },
});
