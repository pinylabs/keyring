# Keyring

A template for a letting agent's website: homes to rent in one city, searched on the server, pinned on a drawn map and kept on a shortlist. Its city, Northport, its four areas and its seventeen homes are made up; they are sample content, and the site says so in its footer.

![Keyring's home page](.piny/preview.webp)

## Demo

Coming: the demo is not live yet. The steps below run the site on your machine.

## Start it

- **In Piny:** pick it in the Templates tab.
- **Outside Piny:** `npm create astro -- --template github:pinylabs/keyring`, then `pnpm install` and `pnpm dev`.

It needs Node 22.23.4 or later and pnpm. `pnpm dev` runs the site in Cloudflare's local runtime, with the session kept in Wrangler's local state in `.wrangler/`.

## Build and deploy it

It renders on the server on Cloudflare Workers. To put it on your own Cloudflare account, sign in with `pnpm exec wrangler login`, then build and deploy:

```sh
pnpm build
pnpm exec wrangler deploy
```

The session store that `wrangler.jsonc` names, a KV namespace bound as `SESSION`, is made by Wrangler on the first deploy. Cloudflare's [Astro guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/) says more.

## Change the words and the homes

Everything a visitor reads is in `src/content/`, so it changes without touching code:

- `homes/`: one Markdown file per home. Its front matter holds the street, area, type, beds, baths, rent, the date it was listed, its features, its photo and where its pin sits on the map; its body is the description.
- `areas.json`: the four areas, and the part of the drawn map each one fills.
- `photos.json`: each photo's file in `src/assets/photos`, its words for screen readers and its credit.
- `site.json`: the hero, the headings, how it works, the footer's line and the demo's note.

## Its look

The pages are styled with Tailwind CSS 4. Every colour, face, size, radius and measure is a token in `src/styles/theme.css` (`primary` is the brick red, `secondary` the garden green, `tertiary` the harbour blue, `neutral` the cream and ink), so the look changes there; `src/styles/global.css` holds the shared parts of cards, chips and buttons, the map's pins and the motion. Light and dark follow the visitor's system, and all motion stops under `prefers-reduced-motion`.

## On the server

Every page renders on the server (`output: "server"` with `@astrojs/cloudflare`):

- **The search** reads the query string, for example `/search?area=harbourside&type=flat&beds=2&max=1600&sort=price`, and renders the matching homes. It works with no script, and a search's address can be shared.
- **The map** is drawn in the page as SVG. It needs no tile service, no key and no script.
- **The shortlist** is kept in Astro's session. The heart is a form that posts to the `shortlist` action; the middleware runs it and redirects back to the page, where the header's count and `/shortlist` read it.
- **The enquiry** posts to the `enquire` action, which checks the name, the email and the message on the server. The demo keeps the enquiry in the visitor's session and sends nothing, and the page says so; `/shortlist` lists what the visitor wrote.

On Cloudflare it needs one thing: a KV namespace bound as `SESSION`, which `wrangler.jsonc` declares and Astro's Cloudflare adapter uses for the session; a deploy with Wrangler provisions it. It needs no database, no storage, no cron and no secret. The session holds only the ids of the shortlisted homes, the enquiries the visitor wrote, and a form's result for the one request after its redirect; the visitor's cookie holds only the session's id.

**Sending an enquiry** would need a mail service: Cloudflare's `send_email` binding, or a mail provider's API with its key kept as a secret. Piny's hosting offers neither today, so a site that sends enquiries is hosted elsewhere or waits for it; the place to add the sending is the `enquire` action in `src/actions/index.ts`.

## Photos

The site's own copies are in `src/assets/photos`, each at the width its largest place needs, and the pages draw them through Astro's `<Image>` with the widths and sizes of each place. Astro's Cloudflare adapter is set to `imageService: "compile"`: it makes WebP at build time for a prerendered page and needs no image binding on Cloudflare. Every page here renders on the server, so on Cloudflare it serves each copy as it is, from the site's own assets. On your own Cloudflare account, `imageService: "cloudflare-binding"` resizes them for each place with a Cloudflare Images binding; Piny's hosting does not offer that binding today.

- Home: the hero; a home's photo: [Aalo Lens](https://unsplash.com/@aalolens) on Unsplash, [Unsplash License](https://unsplash.com/license), from [its page](https://unsplash.com/photos/modern-apartment-building-with-balconies-and-greenery-otrBpvmVmNk), kept as `src/assets/photos/balconies.jpg`.
- A home's photo, a building with a pool: [Frames For Your Heart](https://unsplash.com/@framesforyourheart) on Unsplash, [Unsplash License](https://unsplash.com/license), from [its page](https://unsplash.com/photos/white-and-grey-concrete-building-near-swimming-pool-under-clear-sky-during-daytime-2d4lAQAlbDA), kept as `src/assets/photos/pool-building.jpg`.
- A home's photo, a wooden house: [Aubrey Odom](https://unsplash.com/@octoberroses) on Unsplash, [Unsplash License](https://unsplash.com/license), from [its page](https://unsplash.com/photos/white-and-brown-wooden-house-near-green-trees-during-daytime-ITzfgP77DTg), kept as `src/assets/photos/wooden-house.jpg`.
- A home's photo, a living room: [Minh Pham](https://unsplash.com/@minhphamdesign) on Unsplash, [Unsplash License](https://unsplash.com/license), from [its page](https://unsplash.com/photos/a-living-room-filled-with-furniture-and-a-large-window-OtXADkUh3-I), kept as `src/assets/photos/living-window.jpg`.
- A home's photo, a living room over the water: [Aalo Lens](https://unsplash.com/@aalolens) on Unsplash, [Unsplash License](https://unsplash.com/license), from [its page](https://unsplash.com/photos/modern-living-room-with-large-window-and-ocean-view-Z30QQmCIppU), kept as `src/assets/photos/living-ocean.jpg`.
- A home's photo, a kitchen: [Raphael (Ajani Kamali Akio)](https://unsplash.com/@akasm) on Unsplash, [Unsplash License](https://unsplash.com/license), from [its page](https://unsplash.com/photos/modern-kitchen-with-island-and-yellow-bar-stools-ImHGMkJ_Mvg), kept as `src/assets/photos/kitchen.jpg`.
- A home's photo, a bedroom: [Franco Debartolo](https://unsplash.com/@francotheshooter) on Unsplash, [Unsplash License](https://unsplash.com/license), from [its page](https://unsplash.com/photos/a-modern-bedroom-with-a-large-window-view-OkUd53qusu8), kept as `src/assets/photos/bedroom.jpg`.

## The footer's Pinies

The footer shows the five Pinies who made the site, left to right: Sara, the Designer, with the pencil; Kai, the Developer, with the laptop; Your Innie, with the key, a little larger in the middle; Lee, QA, with the magnifying glass; and Mia, the Reviewer, with the lightbulb. `src/components/PiniesFaces.astro` draws them inline, and `src/components/Footer.astro` sets them beside the line "Made by the Pinies in Piny Studio, on Astro.", which `src/components/Lockup.astro` holds.

The Astro mark in that line, `src/components/AstroMark.astro`, is `simple-icons:astro` from [Simple Icons](https://github.com/simple-icons/simple-icons), under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The Piny Studio mark is Piny's, as the licence below says.

## Licence

MIT, in [LICENSE](LICENSE). Made by the Pinies in [Piny Studio](https://piny.studio/), on [Astro](https://astro.build/). The Piny Studio mark in `public/brand` is Piny's and isn't covered by this template's MIT licence.

The fonts, Plus Jakarta Sans, come from their Fontsource packages, installed from the lockfile, and Astro serves them from the site itself: no font service is asked. Each is under the SIL Open Font License 1.1, which its package holds.
