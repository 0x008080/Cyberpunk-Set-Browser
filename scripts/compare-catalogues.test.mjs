import { describe, expect, it } from 'vitest'
import { compareCatalogues } from './compare-catalogues.mjs'

const set = (id, cardCount, extra = {}) => ({ id, name: id.toUpperCase(), code: id, cardCount, ...extra })
const card = (expansionId, id, extra = {}) => ({ id, expansionId, number: id, name: `Card ${id}`, type: 'Unit', rarity: 'Common', ...extra })

const base = {
  generatedAt: '2026-12-01T00:00:00Z',
  source: 'vendortools',
  expansions: [set('a', 2, { releaseDate: '2026-10-01' })],
  cards: [card('a', '1'), card('a', '2')],
}

describe('compareCatalogues', () => {
  it('reports nothing when nothing changed', () => {
    expect(compareCatalogues(base, structuredClone(base))).toEqual({ changes: [], problems: [] })
  })

  it('treats a missing previous catalogue as all new', () => {
    const result = compareCatalogues(null, base)
    expect(result.problems).toEqual([])
    expect(result.changes).toHaveLength(1)
  })

  it('reports added and updated cards, new sets and date changes', () => {
    const next = {
      ...base,
      expansions: [set('a', 3, { releaseDate: '2026-10-02' }), set('b', 1)],
      cards: [card('a', '1', { rarity: 'Rare' }), card('a', '2'), card('a', '3'), card('b', '1')],
    }
    const { changes, problems } = compareCatalogues(base, next)
    expect(problems).toEqual([])
    expect(changes).toEqual([
      'A: +1 card, 1 card updated, release date 2026-10-01 → 2026-10-02.',
      'B: new set, 1 card.',
    ])
  })

  it('flags a set that disappeared', () => {
    const { problems } = compareCatalogues(base, { ...base, expansions: [], cards: [] })
    expect(problems).toEqual(['A: missing from the new catalogue (had 2 cards).'])
  })

  it('flags cards that disappeared', () => {
    const next = { ...base, expansions: [set('a', 1, { releaseDate: '2026-10-01' })], cards: [card('a', '1')] }
    const { changes, problems } = compareCatalogues(base, next)
    expect(changes).toEqual(['A: -1 card.'])
    expect(problems).toEqual(['A: 1 card gone (Card 2).'])
  })

  it('ignores absent optional fields when comparing cards', () => {
    const next = structuredClone(base)
    next.cards[0].color = undefined
    expect(compareCatalogues(base, next).changes).toEqual([])
  })
})
