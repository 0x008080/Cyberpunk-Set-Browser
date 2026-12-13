// Fetches the real catalogue from the VendorTools API and writes it to
// public/data/catalogue.json in the shape defined in src/catalogue/types.ts.
//
// Run locally with `npm run fetch-catalogue` (reads VENDORTOOLS_API_KEY from
// .env), then commit the JSON. The site itself never calls the API, so
// browsing costs no requests and the key never reaches the browser.
//
// Free tier: 1,000 requests/month, 30/minute. Keep this cheap: use the largest
// page size the API allows, and fetch list endpoints, not one card at a time.

const key = process.env.VENDORTOOLS_API_KEY
if (!key) {
  console.error('Set VENDORTOOLS_API_KEY in .env (see .env.example).')
  process.exit(1)
}

// TODO, once the API docs are confirmed:
//  1. Find the game's id (games endpoint).
//  2. List its expansions → map to Expansion.
//  3. For each expansion, page through its cards → map to Card.
//  4. Count requests and log the total, to keep an eye on the monthly quota.
//  5. Write { generatedAt, source: 'vendortools', expansions, cards }.
console.error('fetch-catalogue is not implemented yet; using placeholder data for now.')
process.exit(1)
