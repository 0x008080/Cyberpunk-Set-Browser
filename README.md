# Cyberpunk TCG Set Browser

A fan-made browser for every retail set and expansion of the Cyberpunk Trading
Card Game. Pick a set, search its cards by name or collector number, filter by
type and rarity, and open any card for its details. Every view has its own link
(e.g. `#/set/PH1/card/PH1-007`), so cards can be shared directly.

It's a static site with a neon cyberpunk look, deployed to GitHub Pages.

> **Status:** the UI is built and running on **placeholder data**. The real
> catalogue will come from the VendorTools API.

## How the data works

The site never calls the API. It reads a static snapshot,
`public/data/catalogue.json`, in the app's own shape (`src/catalogue/types.ts`).
A script fetches the catalogue from the API and converts it into that shape.

This matters because of the API's free tier:

- **1,000 requests a month:** browsing the site costs nothing, since visitors only
  load the snapshot. The catalogue is re-fetched only when a new set comes out.
- **No key in the browser:** the API key lives in a git-ignored `.env` and is only
  read by the fetch script, so it never ends up in the published site.
- **Catalogue only:** pricing, descriptions and card scans aren't included on the
  free tier, so the site doesn't show them.

Scripts:

- `node scripts/make-placeholder-catalogue.mjs` regenerates the placeholder data.
- `npm run fetch-catalogue` fetches the real catalogue (not implemented yet). Copy
  `.env.example` to `.env` and add your `VENDORTOOLS_API_KEY` first.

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
