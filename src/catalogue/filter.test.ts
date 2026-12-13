import { describe, expect, it } from 'vitest'
import { distinct, filterCards, NO_FILTERS, sortByNumber } from './filter'
import type { Card } from './types'

const card = (number: string, name: string, type = 'Unit', rarity = 'Common'): Card => ({
  id: `T-${number}`,
  expansionId: 'T',
  number,
  name,
  type,
  rarity,
})

const cards = [
  card('010', 'Neon Runner', 'Unit', 'Rare'),
  card('002', 'Data Spike', 'Action'),
  card('001', 'Chrome Fixer', 'Unit'),
]

describe('filterCards', () => {
  it('returns everything with no filters', () => {
    expect(filterCards(cards, NO_FILTERS)).toHaveLength(3)
  })

  it('matches names case-insensitively and ignores surrounding spaces', () => {
    expect(filterCards(cards, { ...NO_FILTERS, query: '  neon ' }).map((c) => c.name)).toEqual([
      'Neon Runner',
    ])
  })

  it('matches collector numbers', () => {
    expect(filterCards(cards, { ...NO_FILTERS, query: '002' })[0].name).toBe('Data Spike')
  })

  it('combines type and rarity', () => {
    expect(filterCards(cards, { query: '', type: 'Unit', rarity: 'Rare' })).toHaveLength(1)
    expect(filterCards(cards, { query: '', type: 'Action', rarity: 'Rare' })).toHaveLength(0)
  })
})

describe('sortByNumber', () => {
  it('sorts numerically without mutating the input', () => {
    const input = [card('10', 'a'), card('2', 'b'), card('1', 'c')]
    expect(sortByNumber(input).map((c) => c.number)).toEqual(['1', '2', '10'])
    expect(input[0].number).toBe('10')
  })
})

describe('distinct', () => {
  it('lists unique values, sorted', () => {
    expect(distinct(cards, 'type')).toEqual(['Action', 'Unit'])
  })
})
