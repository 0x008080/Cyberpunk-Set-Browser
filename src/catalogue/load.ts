import type { Catalogue } from './types'

// The site only ever reads this static snapshot, never the live API, so
// browsing costs no API requests and no key is shipped to the browser.
export async function loadCatalogue(): Promise<Catalogue> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/catalogue.json`)
  if (!res.ok) throw new Error(`Couldn’t load the catalogue (HTTP ${res.status}).`)
  return (await res.json()) as Catalogue
}
