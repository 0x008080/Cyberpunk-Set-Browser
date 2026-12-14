import type { Card } from './types'

export type CardFilters = {
  query: string
  type: string // '' = any
  rarity: string // '' = any
  colors: string[] // empty = any; otherwise cards of any of these colours
}

export const NO_FILTERS: CardFilters = { query: '', type: '', rarity: '', colors: [] }

export function filterCards(cards: Card[], { query, type, rarity, colors }: CardFilters): Card[] {
  const q = query.trim().toLowerCase()
  return cards.filter(
    (card) =>
      (!type || card.type === type) &&
      (!rarity || card.rarity === rarity) &&
      (!colors.length || (card.color !== undefined && colors.includes(card.color))) &&
      (!q || card.name.toLowerCase().includes(q) || card.number.includes(q)),
  )
}

// Collector-number order, numerically ("2" before "10").
export function sortByNumber(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }))
}

// The game's colours in the order the colour filter shows them.
const COLOR_ORDER = ['Red', 'Yellow', 'Green', 'Blue']

// The colours present in a set, in COLOR_ORDER; any unexpected colour goes last.
export function colorsIn(cards: Card[]): string[] {
  const present = new Set(cards.flatMap((card) => (card.color ? [card.color] : [])))
  const rank = (c: string) => (COLOR_ORDER.includes(c) ? COLOR_ORDER.indexOf(c) : COLOR_ORDER.length)
  return [...present].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
}

// Distinct values of a field, sorted, for building filter dropdowns.
export function distinct(cards: Card[], field: 'type' | 'rarity'): string[] {
  return [...new Set(cards.map((card) => card[field]))].sort()
}
