import type { Expansion } from '../catalogue/types'
import { assetUrl, formatDate } from '../format'
import { href } from '../route'

export function SetList({ expansions }: { expansions: Expansion[] }) {
  // Newest first; unreleased sets (no date yet) at the top.
  const sorted = [...expansions].sort((a, b) => (b.releaseDate ?? '9999').localeCompare(a.releaseDate ?? '9999'))
  return (
    <section>
      <h1 className="page-title">Sets</h1>
      <ul className="set-grid">
        {sorted.map((set) => (
          <li key={set.id} className="glow-on-hover">
            <a className="set-tile panel" href={href({ view: 'set', setId: set.id })}>
              {set.logo ? (
                <img className="set-logo" src={assetUrl(set.logo)} alt="" loading="lazy" />
              ) : (
                <div className="set-logo set-logo-placeholder" aria-hidden="true">
                  {set.code}
                </div>
              )}
              <span className="set-code">{set.code}</span>
              <span className="set-name">{set.name}</span>
              <span className="set-meta">
                {set.releaseDate ? formatDate(set.releaseDate) : 'Coming soon'} · {set.cardCount} cards
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
