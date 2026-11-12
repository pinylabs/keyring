import type { AstroGlobal } from "astro";

/**
 * What the site keeps for one visitor, in Astro's session: the homes on their shortlist and the enquiries they wrote.
 * The session's cookie holds only an id; the values are in the session store, the `SESSION` KV namespace on
 * Cloudflare and Wrangler's local state in development.
 */

export type Enquiry = App.SessionData["enquiries"][number];

export async function shortlistOf(Astro: AstroGlobal): Promise<string[]> {
	return (await Astro.session?.get("shortlist")) ?? [];
}

export async function enquiriesOf(Astro: AstroGlobal): Promise<Enquiry[]> {
	return (await Astro.session?.get("enquiries")) ?? [];
}

/**
 * The address a form posts an action to: the page it is on, with its query string kept and the action named, and a
 * fragment so the visitor lands back where they were. The middleware runs the action and redirects back.
 */
export function actionHref(Astro: AstroGlobal, action: string, fragment?: string): string {
	const name = new URLSearchParams(String(action).replace(/^\?/, "")).get("_action") ?? "";
	const url = new URL(Astro.url);
	url.searchParams.set("_action", name);
	return `${url.pathname}${url.search}${fragment ? `#${fragment}` : ""}`;
}
