/// <reference types="astro/client" />

type KeyringActionResult = ReturnType<ReturnType<typeof import("astro:actions").getActionContext>["serializeActionResult"]>;

declare namespace App {
	interface Locals {
		/** The fields of a form whose action was refused, so the page can show them again with the reasons. */
		fields?: Record<string, string>;
	}
	interface SessionData {
		/** The ids of the homes on the visitor's shortlist, in the order they were saved. */
		shortlist: string[];
		/** The enquiries the visitor wrote. The demo keeps them here and sends nothing. */
		enquiries: { home: string; name: string; email: string; message: string; at: string }[];
		/** A form action's result, kept across the redirect that follows it. */
		flash: { action: string; result: KeyringActionResult; fields: Record<string, string> };
	}
}
