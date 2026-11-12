import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Every page renders on the server, so the search reads the query string and the shortlist reads the visitor's
// session. The adapter keeps the session in the `SESSION` KV binding that wrangler.jsonc declares. The photos are
// linked from Unsplash as they are, so no image binding is asked for.
export default defineConfig({
	output: "server",
	adapter: cloudflare({ imageService: "passthrough" }),
	vite: {
		plugins: [tailwindcss()],
	},
	devToolbar: { enabled: false },
});
