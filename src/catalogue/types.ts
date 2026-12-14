// The app's own catalogue shape. Whatever the API returns gets mapped into
// this by scripts/fetch-catalogue.mjs, so the UI never depends on API field names.

export type Expansion = {
  id: string
  name: string
  code: string // short set code shown on cards, e.g. "PH1"
  releaseDate?: string // ISO date, YYYY-MM-DD; missing for unreleased sets
  cardCount: number
  logo?: string // a path inside public/ ("images/foo.png") or a full URL
}

export type Card = {
  id: string
  expansionId: string
  number: string // collector number within the set, e.g. "007"
  name: string
  type: string
  rarity: string
  color?: string
  cost?: number
  power?: number
  imageUrl?: string
  ram?: number
  classification?: string // e.g. "Ganger, Ripperdoc"
  rules?: string // card text; lines separated by \n
  artist?: string
}

export type Catalogue = {
  generatedAt: string
  source: 'vendortools'
  expansions: Expansion[]
  cards: Card[]
}
