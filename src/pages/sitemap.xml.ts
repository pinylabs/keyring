import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

// The site's pages, at the address it is served on: its own pages and one for each entry of its content.
export const GET: APIRoute = async ({ site, url }) => {
	const base = site ?? url;
	const pages = [["/", "/search"], ...(await getCollection("homes")).map(home => `/homes/${home.id}`)];
	const entries = pages.map(page => `<url><loc>${new URL(page, base).href}</loc></url>`).join("");
	return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`, { headers: { "content-type": "application/xml; charset=utf-8" } });
};
