import { useEffect, useState } from 'react'

// Hash-based routes, so deep links work on GitHub Pages without server rewrites.
//   #/                       → all sets
//   #/set/:setId             → one set
//   #/set/:setId/card/:id    → one set with a card's details open
export type Route =
  | { view: 'sets' }
  | { view: 'set'; setId: string; cardId?: string }

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  if (parts[0] === 'set' && parts[1]) {
    return parts[2] === 'card' && parts[3]
      ? { view: 'set', setId: parts[1], cardId: parts[3] }
      : { view: 'set', setId: parts[1] }
  }
  return { view: 'sets' }
}

export function href(route: Route): string {
  if (route.view === 'sets') return '#/'
  const set = `#/set/${encodeURIComponent(route.setId)}`
  return route.cardId ? `${set}/card/${encodeURIComponent(route.cardId)}` : set
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
