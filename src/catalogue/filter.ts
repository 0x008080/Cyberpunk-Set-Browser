import type { Card } from './types'

export type CardFilters = {
  query: string
  type: string // '' = any
  rarity: string // '' = any
}

export const NO_FILTERS: CardFilters = { query: '', type: '', rarity: '' }

export function filterCards(cards: Card[], { query, type, rarity }: CardFilters): Card[] {
  const q = query.trim().toLowerCase()
  return cards.filter(
    (card) =>
      (!type || card.type === type) &&
      (!rarity || card.rarity === rarity) &&
      (!q || card.name.toLowerCase().includes(q) || card.number.includes(q)),
  )
}

// Collector-number order, numerically ("2" before "10").
export function sortByNumber(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }))
}

// Distinct values of a field, sorted, for building filter dropdowns.
export function distinct(cards: Card[], field: 'type' | 'rarity'): string[] {
  return [...new Set(cards.map((card) => card[field]))].sort()
}
