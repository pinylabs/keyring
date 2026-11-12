import { ActionError, defineAction } from "astro:actions";
import { getEntry } from "astro:content";
import { z } from "astro/zod";

/**
 * The two things a visitor does on the server. Both are plain HTML forms, so they work with no script; the
 * middleware runs them and redirects back to the page the form was on.
 */

async function homeExists(id: string): Promise<void> {
	if (!(await getEntry("homes", id))) throw new ActionError({ code: "NOT_FOUND", message: "That home is no longer listed." });
}

export const server = {
	/** The heart: put a home on the visitor's shortlist, or take it off. */
	shortlist: defineAction({
		accept: "form",
		input: z.object({ home: z.string().max(80) }),
		handler: async ({ home }, context) => {
			await homeExists(home);
			const list = (await context.session?.get("shortlist")) ?? [];
			const saved = !list.includes(home);
			context.session?.set("shortlist", saved ? [...list, home] : list.filter((id) => id !== home));
			return { home, saved };
		},
	}),

	/**
	 * An enquiry about a home, checked here on the server. The demo keeps it in the visitor's session and sends
	 * nothing: sending needs a mail service and its key, which the README describes.
	 */
	enquire: defineAction({
		accept: "form",
		input: z.object({
			home: z.string().max(80),
			name: z.string().trim().min(1, "Please give your name.").max(80, "Please keep your name under 80 characters."),
			email: z.string().trim().pipe(z.email("Please give an email address the agent could answer.")),
			message: z
				.string()
				.trim()
				.min(10, "Please write a line or two about what you'd like to know.")
				.max(1000, "Please keep your message under 1,000 characters."),
		}),
		handler: async ({ home, name, email, message }, context) => {
			await homeExists(home);
			const enquiries = (await context.session?.get("enquiries")) ?? [];
			context.session?.set("enquiries", [...enquiries.slice(-19), { home, name, email, message, at: new Date().toISOString() }]);
			return { home };
		},
	}),
};
