import type { Expansion } from '../catalogue/types'
import { formatDate } from '../format'
import { href } from '../route'

export function SetList({ expansions }: { expansions: Expansion[] }) {
  // Newest first.
  const sorted = [...expansions].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
  return (
    <section>
      <h1 className="page-title">Sets</h1>
      <ul className="set-grid">
        {sorted.map((set) => (
          <li key={set.id} className="glow-on-hover">
            <a className="set-tile panel" href={href({ view: 'set', setId: set.id })}>
              {set.logo ? (
                <img className="set-logo" src={`${import.meta.env.BASE_URL}${set.logo}`} alt="" loading="lazy" />
              ) : (
                <div className="set-logo set-logo-placeholder" aria-hidden="true">
                  {set.code}
                </div>
              )}
              <span className="set-code">{set.code}</span>
              <span className="set-name">{set.name}</span>
              <span className="set-meta">
                {formatDate(set.releaseDate)} · {set.cardCount} cards
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
