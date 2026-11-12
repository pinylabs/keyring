import { getCollection, type CollectionEntry } from "astro:content";
import { chipFeatures, featureLabels, features, type Feature } from "./features.ts";

/**
 * The search, on the server. The query string is the whole search, so a result page works with no script and its
 * address can be shared: `/search?area=harbourside&type=flat&beds=2&max=1600&has=balcony&sort=price`. Anything the
 * server does not recognise is left out rather than refused.
 */

export type Home = CollectionEntry<"homes">;
export type Area = CollectionEntry<"areas">;

export const sorts = [
	{ id: "newest", label: "Newest" },
	{ id: "price", label: "Price" },
	{ id: "distance", label: "Distance", title: "Nearest to Northport Station first" },
] as const;
export type Sort = (typeof sorts)[number]["id"];

export const types = [
	{ id: "flat", label: "Flat", plural: "flats" },
	{ id: "house", label: "House", plural: "houses" },
] as const;
export type HomeType = (typeof types)[number]["id"];

/** The choices of the search form. */
export const bedChoices = [1, 2, 3];
export const priceChoices = [1250, 1600, 2000, 2500];

/** Northport Station, the point the Distance sort measures from, on the drawn map. */
export const station: [number, number] = [760, 640];

export type Query = {
	area?: string;
	type?: HomeType;
	beds?: number;
	max?: number;
	has: Feature[];
	sort: Sort;
	/** The home whose enquiry form is open. */
	ask?: string;
};

const whole = (value: string | null, min: number, max: number): number | undefined => {
	if (!value || !/^\d{1,6}$/.test(value)) return undefined;
	const n = Number(value);
	return n >= min && n <= max ? n : undefined;
};

/** Read a search from the query string. */
export function readQuery(params: URLSearchParams, areas: Area[]): Query {
	const area = params.get("area") ?? undefined;
	const type = params.get("type");
	const sort = params.get("sort");
	const ask = params.get("ask");
	const has = [...new Set(params.getAll("has"))].filter((f): f is Feature => (features as string[]).includes(f));
	return {
		area: areas.some((a) => a.id === area) ? area : undefined,
		type: types.some((t) => t.id === type) ? (type as HomeType) : undefined,
		beds: whole(params.get("beds"), 1, 9),
		max: whole(params.get("max"), 100, 100000),
		has,
		sort: sorts.some((s) => s.id === sort) ? (sort as Sort) : "newest",
		ask: ask && /^[a-z0-9-]{1,80}$/.test(ask) ? ask : undefined,
	};
}

/** The address of a search, with some of its parts changed. The enquiry form closes unless `ask` is given. */
export function searchHref(query: Query, change: Partial<Query> = {}): string {
	const next: Query = { ...query, ask: undefined, ...change };
	const params = new URLSearchParams();
	if (next.area) params.set("area", next.area);
	if (next.type) params.set("type", next.type);
	if (next.beds) params.set("beds", String(next.beds));
	if (next.max) params.set("max", String(next.max));
	for (const feature of next.has) params.append("has", feature);
	if (next.sort !== "newest") params.set("sort", next.sort);
	if (next.ask) params.set("ask", next.ask);
	const search = params.toString();
	return search ? `/search?${search}` : "/search";
}

export const distance = (home: Home): number => Math.hypot(home.data.pin[0] - station[0], home.data.pin[1] - station[1]);

export function matches(home: Home, query: Query): boolean {
	const data = home.data;
	if (query.area && data.area.id !== query.area) return false;
	if (query.type && data.type !== query.type) return false;
	if (query.beds && data.beds < query.beds) return false;
	if (query.max && data.rent > query.max) return false;
	return query.has.every((feature) => data.features.includes(feature));
}

export function sortHomes(homes: Home[], sort: Sort): Home[] {
	const byNewest = (a: Home, b: Home) => b.data.listed.getTime() - a.data.listed.getTime();
	const order = {
		newest: byNewest,
		price: (a: Home, b: Home) => a.data.rent - b.data.rent || byNewest(a, b),
		distance: (a: Home, b: Home) => distance(a) - distance(b) || byNewest(a, b),
	}[sort];
	return [...homes].sort(order);
}

/** Every home, newest first. */
export async function allHomes(): Promise<Home[]> {
	return sortHomes(await getCollection("homes"), "newest");
}

export async function allAreas(): Promise<Area[]> {
	return (await getCollection("areas")).sort((a, b) => a.data.order - b.data.order);
}

/** How many homes each area has, and its lowest rent. */
export function areaStats(area: Area, homes: Home[]): { count: number; from: number } {
	const rents = homes.filter((home) => home.data.area.id === area.id).map((home) => home.data.rent);
	return { count: rents.length, from: rents.length ? Math.min(...rents) : 0 };
}

/** The search's chips: the filters it has, each one removable, then features that could be added. */
export function chips(query: Query, areas: Area[]): { label: string; on: boolean; href: string }[] {
	const list: { label: string; on: boolean; href: string }[] = [];
	const area = areas.find((a) => a.id === query.area);
	if (area) list.push({ label: area.data.name, on: true, href: searchHref(query, { area: undefined }) });
	const type = types.find((t) => t.id === query.type);
	if (type) list.push({ label: type.label, on: true, href: searchHref(query, { type: undefined }) });
	if (query.beds) list.push({ label: `${query.beds}+ beds`, on: true, href: searchHref(query, { beds: undefined }) });
	if (query.max) list.push({ label: `Up to ${money(query.max)}`, on: true, href: searchHref(query, { max: undefined }) });
	for (const feature of query.has) {
		list.push({ label: featureLabels[feature], on: true, href: searchHref(query, { has: query.has.filter((f) => f !== feature) }) });
	}
	for (const feature of chipFeatures.filter((f) => !query.has.includes(f))) {
		list.push({ label: featureLabels[feature], on: false, href: searchHref(query, { has: [...query.has, feature] }) });
	}
	return list;
}

/** The search in words, for the page's title: "2+ bed flats in Harbourside". */
export function describe(query: Query, areas: Area[], city: string): string {
	const area = areas.find((a) => a.id === query.area);
	const kind = types.find((t) => t.id === query.type)?.plural ?? "homes";
	const beds = query.beds ? `${query.beds}+ bed ` : "";
	const max = query.max ? ` up to ${money(query.max)}` : "";
	return `${beds}${kind} in ${area?.data.name ?? city}${max}`.replace(/^./, (c) => c.toUpperCase());
}

export const money = (pounds: number): string => `£${String(pounds).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const shortDate = (date: Date): string => `${date.getUTCDate()} ${months[date.getUTCMonth()]}`;

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** A home's kind in a word: its label, such as Loft, or its type. */
export const kind = (home: Home): string => home.data.label ?? types.find((t) => t.id === home.data.type)?.label ?? "";

/** The facts under a home's card: beds, baths, its kind and its first feature. */
export function cardFacts(home: Home): string[] {
	const first = home.data.features[0];
	return [count(home.data.beds, "bed"), count(home.data.baths, "bath"), kind(home), ...(first ? [featureLabels[first]] : [])];
}

/** The facts of a result: beds, baths, every feature and the date it is free from. */
export function resultFacts(home: Home): string[] {
	return [
		count(home.data.beds, "bed"),
		count(home.data.baths, "bath"),
		...home.data.features.map((feature) => featureLabels[feature]),
		...(home.data.available ? [`Available ${shortDate(home.data.available)}`] : []),
	];
}

/** A photo's address on Unsplash's image service, at a width. */
export const photoSrc = (src: string, width: number): string => `${src}?w=${width}&q=75&auto=format&fit=crop`;
