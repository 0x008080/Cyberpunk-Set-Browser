import { describe, expect, it } from 'vitest'
import { colorsIn, distinct, filterCards, NO_FILTERS, sortByNumber } from './filter'
import type { Card } from './types'

const card = (number: string, name: string, type = 'Unit', rarity = 'Common', color?: string): Card => ({
  id: `T-${number}`,
  expansionId: 'T',
  number,
  name,
  type,
  rarity,
  color,
})

const cards = [
  card('010', 'Neon Runner', 'Unit', 'Rare', 'Red'),
  card('002', 'Data Spike', 'Action', 'Common', 'Blue'),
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
    expect(filterCards(cards, { ...NO_FILTERS, type: 'Unit', rarity: 'Rare' })).toHaveLength(1)
    expect(filterCards(cards, { ...NO_FILTERS, type: 'Action', rarity: 'Rare' })).toHaveLength(0)
  })

  it('matches any of the selected colours, skipping colourless cards', () => {
    const names = (colors: string[]) => filterCards(cards, { ...NO_FILTERS, colors }).map((c) => c.name)
    expect(names(['Red'])).toEqual(['Neon Runner'])
    expect(names(['Red', 'Blue'])).toEqual(['Neon Runner', 'Data Spike'])
    expect(names(['Green'])).toEqual([])
  })
})

describe('sortByNumber', () => {
  it('sorts numerically without mutating the input', () => {
    const input = [card('10', 'a'), card('2', 'b'), card('1', 'c')]
    expect(sortByNumber(input).map((c) => c.number)).toEqual(['1', '2', '10'])
    expect(input[0].number).toBe('10')
  })
})

describe('colorsIn', () => {
  it('lists the colours present in game order, unknown ones last', () => {
    const mixed = [...cards, card('003', 'x', 'Unit', 'Common', 'Purple'), card('004', 'y', 'Unit', 'Common', 'Yellow')]
    expect(colorsIn(mixed)).toEqual(['Red', 'Yellow', 'Blue', 'Purple'])
  })
})

describe('distinct', () => {
  it('lists unique values, sorted', () => {
    expect(distinct(cards, 'type')).toEqual(['Action', 'Unit'])
  })
})
