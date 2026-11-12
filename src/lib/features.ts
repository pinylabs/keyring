/** The features a home can have, and the words the pages use for them. The search's chips filter by them. */
export const featureLabels = {
	balcony: "Balcony",
	garden: "Garden",
	pool: "Pool",
	furnished: "Furnished",
	lift: "Lift",
	pets: "Pets OK",
	parking: "Parking",
} as const;

export type Feature = keyof typeof featureLabels;

export const features = Object.keys(featureLabels) as [Feature, ...Feature[]];

/** The features the results offer as chips before any is chosen. */
export const chipFeatures: Feature[] = ["balcony", "pets"];
