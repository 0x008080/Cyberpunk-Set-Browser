import { describe, expect, it } from 'vitest'
import { href, parseHash, type Route } from './route'

describe('parseHash', () => {
  it.each(['', '#', '#/', '#/nonsense', '#/set'])('%j → set list', (hash) => {
    expect(parseHash(hash)).toEqual({ view: 'sets' })
  })

  it('parses a set and a card', () => {
    expect(parseHash('#/set/PH1')).toEqual({ view: 'set', setId: 'PH1' })
    expect(parseHash('#/set/PH1/card/PH1-007')).toEqual({
      view: 'set',
      setId: 'PH1',
      cardId: 'PH1-007',
    })
  })
})

describe('href', () => {
  it.each<Route>([
    { view: 'sets' },
    { view: 'set', setId: 'PH1' },
    { view: 'set', setId: 'odd id/with slash', cardId: 'c 1' },
  ])('round-trips %j', (route) => {
    expect(parseHash(href(route))).toEqual(route)
  })
})
