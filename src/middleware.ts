import { getActionContext } from "astro:actions";
import { defineMiddleware } from "astro:middleware";

/**
 * Post, then redirect, then show. A form's action runs here; its result waits in the visitor's session while the
 * browser follows a redirect back to the page the form was on, so a reload never posts the form twice. A refused
 * form's fields wait with it, so the page can show them again beside the reasons.
 */
export const onRequest = defineMiddleware(async (context, next) => {
	if (context.isPrerendered) return next();
	const { action, setActionResult, serializeActionResult } = getActionContext(context);

	if (action?.calledFrom === "form") {
		const fields: Record<string, string> = {};
		try {
			for (const [key, value] of await context.request.clone().formData()) {
				if (typeof value === "string") fields[key] = value.slice(0, 2000);
			}
		} catch {
			// A body that is not a form keeps no fields; the action refuses it.
		}
		const result = await action.handler();
		context.session?.set("flash", { action: action.name, result: serializeActionResult(result), fields: result.error ? fields : {} });
		const back = new URL(context.url);
		back.searchParams.delete("_action");
		return context.redirect(`${back.pathname}${back.search}`, 303);
	}

	const flash = await context.session?.get("flash");
	if (flash) {
		context.session?.delete("flash");
		setActionResult(flash.action, flash.result);
		context.locals.fields = flash.fields;
	}
	return next();
});
