# Cyberpunk TCG Set Browser

A fan-made browser for every retail set and expansion of the Cyberpunk Trading
Card Game. Pick a set, search its cards by name or collector number, filter by
type and rarity, and open any card for its details. Every view has its own link
(e.g. `#/set/welcome-to-night-city-retail/card/v-005a`), so cards can be shared directly.

It's a static site with a neon cyberpunk look, deployed to GitHub Pages.

Card data and images come from the VendorTools API. The site covers Welcome to
Night City, the two retail starter decks, and the Edgerunners: Burn Bright
previews.

## How the data works

The site never calls the API. It reads a static snapshot,
`public/data/catalogue.json`, in the app's own shape (`src/catalogue/types.ts`).
A script fetches the catalogue from the API and converts it into that shape.

This matters because of the API's free tier:

- **1,000 requests a month:** browsing the site costs nothing, since visitors only
  load the snapshot. The catalogue is re-fetched only when a new set comes out.
- **No key in the browser:** the API key and secret live in a git-ignored `.env`
  and are only read by the fetch script, so they never end up in the published
  site. Card images and set logos are free public links, so the site loads them
  directly.
- **Catalogue only:** pricing and card scans aren't included on the free tier, so
  the site doesn't show them. Card text, artist and other details are included.

Scripts:

- `npm run fetch-catalogue -- --sample` saves one raw page of expansions and one
  of cards to `scripts/samples/` (1–2 requests), to check the API's response shape.
- `npm run fetch-catalogue` fetches the real catalogue for the sets listed in the
  script (about 8 requests) and prints what changed since the committed one. It
  writes nothing if nothing changed, and refuses to write if a set or cards went
  missing; add `-- --force` if that's expected. To add a set, add it to `SETS`
  at the top of the script.
  First create a `.env` file containing `VENDORTOOLS_API_KEY=vt_pk_…` and
  `VENDORTOOLS_API_SECRET=vt_sk_…` (it's git-ignored). Run it from
  your own machine: the free quota is shared per network, so CI runners won't do.

Set logos and other artwork go in `public/images/`; a set's `logo` field points
to its file.

## Development

```sh
npm install
npm run dev      # dev server at http://localhost:5173
npm test         # unit tests (filters, routing)
npm run lint
npm run build    # production build in dist/
```

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.

## Disclaimer

Unofficial fan project, not affiliated with or endorsed by the game's
publisher. Cyberpunk and related logos are trademarks of their respective
owners.
