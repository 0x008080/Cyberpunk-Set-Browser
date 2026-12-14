// Fetches the real catalogue from the VendorTools API and writes it to
// public/data/catalogue.json in the shape defined in src/catalogue/types.ts.
//
// Run locally (reads the key and secret from .env), then commit the JSON. The
// site itself never calls the API, so browsing costs nothing and the
// credentials never reach the browser. Picture links in the responses
// (imageUrl, logoUrl) are free public URLs, so the site can load them directly.
//
//   npm run fetch-catalogue -- --sample [slug]
//       saves one raw page of expansions (skipped if already saved) and one
//       page of cards to scripts/samples/, to see the shape. 1–2 units.
//   npm run fetch-catalogue [-- --force]
//       full refresh of the sets listed in SETS below: 1 unit for the
//       expansions list, plus 1 per 50 cards (about 8 units in total).
//       Prints what changed since the committed catalogue. Writes nothing if
//       nothing changed, and refuses to write if a set or cards went missing,
//       unless --force is given.
//
// Free tier: 1,000 units/month, 30 calls/minute, shared by every free key on
// the same network, so run this from your own machine, not CI. Errors cost
// nothing; a 429 means the quota is gone until 00:00 UTC on the 1st.

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { compareCatalogues } from './compare-catalogues.mjs'

const BASE = 'https://api.vendortools.net/v1/cyberpunk-tcg'
const MIN_GAP_MS = 2100 // stay just under 30 calls/minute
// VendorTools asks apps to name themselves and their site, so they can tell
// our calls apart from anyone misusing the key.
const USER_AGENT = 'CyberpunkSetBrowser/0.1 (+https://0x008080.github.io/Cyberpunk-Set-Browser/)'

const key = process.env.VENDORTOOLS_API_KEY
const secret = process.env.VENDORTOOLS_API_SECRET
if (!key || !secret) {
  console.error('Set VENDORTOOLS_API_KEY and VENDORTOOLS_API_SECRET in .env, e.g. VENDORTOOLS_API_KEY=vt_pk_… and VENDORTOOLS_API_SECRET=vt_sk_…')
  process.exit(1)
}
if (!key.startsWith('vt_pk_') || !secret.startsWith('vt_sk_')) {
  console.error('Expected VENDORTOOLS_API_KEY to start with vt_pk_ and VENDORTOOLS_API_SECRET with vt_sk_. Swapped?')
  process.exit(1)
}

let calls = 0
let lastCall = 0

async function get(path) {
  const wait = lastCall + MIN_GAP_MS - Date.now()
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  lastCall = Date.now()
  calls++

  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'X-Vendor-Tools-Key': key,
      'X-Vendor-Tools-Secret': secret,
      Accept: 'application/json',
      'User-Agent': USER_AGENT,
    },
  })
  if (res.status === 429) {
    console.error(`429 on ${path}: rate or monthly quota exceeded. Stopping.`)
    console.error(await res.text())
    process.exit(1)
  }
  if (!res.ok) {
    throw new Error(`${res.status} on ${path}: ${await res.text()}`)
  }
  return res.json()
}

// Every list response looks like { ok, data: { items, meta: { limit, offset,
// total, hasMore } } }.
async function sample() {
  const dir = new URL('./samples/', import.meta.url)
  await mkdir(dir, { recursive: true })

  // Reuse a saved expansions page rather than spending a unit on it again.
  const expansionsFile = new URL('expansions.json', dir)
  if (!existsSync(expansionsFile)) {
    await writeFile(expansionsFile, JSON.stringify(await get('/expansions'), null, 2))
  }

  // Cards from the main retail set (override with --sample <slug>).
  const i = process.argv.indexOf('--sample')
  const slug = process.argv[i + 1] ?? 'welcome-to-night-city-retail'
  const cards = await get(`/expansions/${encodeURIComponent(slug)}/cards`)
  await writeFile(new URL('cards.json', dir), JSON.stringify(cards, null, 2))

  console.log(`Saved raw responses to scripts/samples/ (${calls} units used).`)
}

// The sets the browser shows, in the API's slugs. The API's own codes are
// long ("WELCOMETONIGHTCITYRETAIL"), so each gets a short display code. A
// local logo in public/images/ wins over the API's logoUrl.
const SETS = [
  { slug: 'welcome-to-night-city-retail', code: 'WNC', logo: 'images/Logo_Welcome_to_Night_City_Logo.png' },
  { slug: 'starter-deck-embracing-power-retail', code: 'EP' },
  { slug: 'starter-deck-the-heist-retail', code: 'TH' },
  { slug: 'edgerunners-burn-bright', code: 'EBB' },
]

const PAGE_SIZE = 50
const MAX_PAGES_PER_SET = 20 // a safety stop, so a paging bug can't drain the quota

// Attribute values all arrive as strings.
function toNumber(value) {
  if (value === undefined || value === null || value === '') return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

function text(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

async function fetchExpansions() {
  const all = []
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data } = await get(`/expansions?limit=${PAGE_SIZE}&offset=${offset}`)
    all.push(...data.items)
    if (!data.meta?.hasMore || data.items.length === 0) return all
  }
}

// Card lists page with a cursor (meta.nextCursor) rather than an offset.
async function fetchCards(slug) {
  const all = []
  let cursor
  for (let page = 0; page < MAX_PAGES_PER_SET; page++) {
    const query = `limit=${PAGE_SIZE}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`
    const { data } = await get(`/expansions/${encodeURIComponent(slug)}/cards?${query}`)
    // If the API ignored the cursor we'd get page one again; stop before
    // looping on it.
    if (cursor && data.items[0] && data.items[0].id === all[0]?.id) {
      throw new Error(`The cursor parameter seems to be ignored on ${slug}; stopping.`)
    }
    all.push(...data.items)
    if (!data.meta?.hasMore || !data.meta.nextCursor || data.items.length === 0) return all
    cursor = data.meta.nextCursor
  }
  throw new Error(`${slug} has more than ${MAX_PAGES_PER_SET} pages; raise MAX_PAGES_PER_SET if that's real.`)
}

function mapCard(raw, expansionId) {
  const a = raw.attributes ?? {}
  return {
    id: raw.slug,
    expansionId,
    number: raw.collectorNumber ?? a.code ?? '',
    name: raw.name,
    type: text(a.type) ?? 'Unknown',
    rarity: text(raw.rarity ?? a.rarity) ?? 'Unknown',
    color: text(a.color),
    cost: toNumber(a.cost),
    power: toNumber(a.power),
    imageUrl: text(raw.imageUrl),
    ram: toNumber(a.ram),
    classification: text(a.classification),
    rules: text(a.rules),
    artist: text(a.artist),
  }
}

async function fetchAll() {
  const apiExpansions = await fetchExpansions()
  const expansions = []
  const cards = []

  for (const set of SETS) {
    const raw = apiExpansions.find((e) => e.slug === set.slug)
    if (!raw) {
      console.warn(`- ${set.slug}: not in the expansions list, skipped.`)
      continue
    }
    const setCards = (await fetchCards(set.slug)).map((c) => mapCard(c, set.slug))
    if (setCards.length === 0) {
      console.warn(`- ${raw.name}: no cards yet, skipped.`)
      continue
    }
    const ids = new Set(setCards.map((c) => c.id))
    if (ids.size !== setCards.length) console.warn(`- ${raw.name}: duplicate card slugs; some cards will clash.`)

    expansions.push({
      id: set.slug,
      name: raw.name,
      code: set.code,
      releaseDate: text(raw.releaseDate),
      cardCount: setCards.length,
      logo: set.logo ?? text(raw.logoUrl),
    })
    cards.push(...setCards)
    console.log(`- ${raw.name}: ${setCards.length} cards`)
  }

  console.log(`(${calls} units used)\n`)

  const out = new URL('../public/data/catalogue.json', import.meta.url)
  const previous = existsSync(out) ? JSON.parse(await readFile(out, 'utf8')) : null
  const catalogue = { generatedAt: new Date().toISOString(), source: 'vendortools', expansions, cards }
  const { changes, problems } = compareCatalogues(previous, catalogue)

  if (changes.length === 0 && problems.length === 0) {
    // Leaving the file alone keeps generatedAt as "when the data last changed".
    console.log('No changes since the committed catalogue; nothing written.')
    return
  }
  console.log('Changes:')
  for (const line of changes) console.log(`  ${line}`)
  if (problems.length) {
    console.warn('\nData went missing:')
    for (const line of problems) console.warn(`  ${line}`)
    if (!process.argv.includes('--force')) {
      console.error('\nNot written. If this is expected, run again with --force.')
      process.exit(1)
    }
    console.warn('\n--force given, writing anyway.')
  }

  // JSON.stringify drops undefined fields, so optional ones simply go missing.
  await writeFile(out, JSON.stringify(catalogue, null, 2) + '\n')
  console.log(`\nWrote ${expansions.length} sets and ${cards.length} cards to public/data/catalogue.json.`)
}

if (process.argv.includes('--sample')) {
  await sample()
} else {
  await fetchAll()
}
