# Set Browser

Browse trading card game sets and their cards: search by name or number, filter
by type and rarity, and open any card for its details. Runs entirely in the
browser as a static site.

Currently showing **placeholder data**; the real catalogue will come from the
VendorTools API.

## How the data works

The site never calls the API. It reads a static snapshot,
`public/data/catalogue.json`, in the shape defined in `src/catalogue/types.ts`.
This keeps browsing free of API requests and keeps the API key out of the
browser.

- `node scripts/make-placeholder-catalogue.mjs` regenerates the placeholder data.
- `npm run fetch-catalogue` will fetch the real catalogue (not implemented yet).
  It reads `VENDORTOOLS_API_KEY` from `.env`; see `.env.example`.

## Development

```sh
npm install
npm run dev      # dev server
npm test         # unit tests
npm run lint
npm run build    # production build in dist/
```

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.

Unofficial fan project, not affiliated with the game's publisher.
