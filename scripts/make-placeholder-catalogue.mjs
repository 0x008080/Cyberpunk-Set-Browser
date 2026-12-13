// Writes public/data/catalogue.json with made-up sets and cards, so the UI can
// be built before the real API is wired up. Deterministic: same output every run.
// Usage: node scripts/make-placeholder-catalogue.mjs
import { mkdirSync, writeFileSync } from 'node:fs'

const SETS = [
  { code: 'PH1', name: 'Placeholder Set One', releaseDate: '2026-01-16', size: 30, logo: 'images/Logo_Welcome_to_Night_City_Logo.png' },
  { code: 'PH2', name: 'Placeholder Set Two', releaseDate: '2026-05-08', size: 24 },
  { code: 'PH3', name: 'Placeholder Set Three', releaseDate: '2026-10-02', size: 18 },
]
const FIRST = ['Neon', 'Chrome', 'Ghost', 'Static', 'Voltage', 'Night', 'Signal', 'Rust', 'Glitch', 'Echo']
const SECOND = ['Runner', 'Fixer', 'Spike', 'Relay', 'Drifter', 'Market', 'Protocol', 'Courier', 'Tower', 'Hound']
const TYPES = ['Unit', 'Unit', 'Unit', 'Action', 'Action', 'Gear', 'Location']
const RARITIES = ['Common', 'Common', 'Common', 'Uncommon', 'Uncommon', 'Rare', 'Epic']
const COLORS = ['Red', 'Blue', 'Green', 'Yellow']

// Small seeded PRNG (mulberry32) so the data doesn't change between runs.
let seed = 2077
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (list) => list[Math.floor(random() * list.length)]

const expansions = []
const cards = []
for (const set of SETS) {
  expansions.push({
    id: set.code,
    name: set.name,
    code: set.code,
    releaseDate: set.releaseDate,
    cardCount: set.size,
    ...(set.logo && { logo: set.logo }),
  })
  for (let i = 1; i <= set.size; i++) {
    const number = String(i).padStart(3, '0')
    const type = pick(TYPES)
    cards.push({
      id: `${set.code}-${number}`,
      expansionId: set.code,
      number,
      name: `${pick(FIRST)} ${pick(SECOND)}`,
      type,
      rarity: pick(RARITIES),
      color: pick(COLORS),
      cost: 1 + Math.floor(random() * 6),
      ...(type === 'Unit' && { power: 1 + Math.floor(random() * 8) }),
    })
  }
}

const catalogue = { generatedAt: new Date(0).toISOString(), source: 'placeholder', expansions, cards }
mkdirSync('public/data', { recursive: true })
writeFileSync('public/data/catalogue.json', JSON.stringify(catalogue, null, 2) + '\n')
console.log(`Wrote ${expansions.length} sets and ${cards.length} cards to public/data/catalogue.json`)
