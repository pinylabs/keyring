import type { APIRoute } from "astro";

// Every page may be read by a search engine. The sitemap is named where the site's address is known: from Astro's
// `site`, or, on a page rendered on the server, from the request.
export const GET: APIRoute = ({ site, url }) => {
	const base = site ?? url;
	const sitemap = base ? `\nSitemap: ${new URL("/sitemap.xml", base).href}\n` : "";
	return new Response(`User-agent: *\nAllow: /\n${sitemap}`, { headers: { "content-type": "text/plain; charset=utf-8" } });
};
