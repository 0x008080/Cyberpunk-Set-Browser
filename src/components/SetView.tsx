import { useMemo, useState } from 'react'
import { colorsIn, distinct, filterCards, NO_FILTERS, sortByNumber, type CardFilters } from '../catalogue/filter'
import type { Card, Expansion } from '../catalogue/types'
import { formatDate } from '../format'
import { href } from '../route'
import { CardArt } from './CardArt'

export function SetView({ set, cards }: { set: Expansion; cards: Card[] }) {
  const [filters, setFilters] = useState<CardFilters>(NO_FILTERS)
  const sorted = useMemo(() => sortByNumber(cards), [cards])
  const shown = filterCards(sorted, filters)
  const update = (patch: Partial<CardFilters>) => setFilters((f) => ({ ...f, ...patch }))

  return (
    <section>
      <a className="back-link" href={href({ view: 'sets' })}>
        ← All sets
      </a>
      <h1 className="page-title">
        {set.name} <span className="set-code">{set.code}</span>
      </h1>
      <p className="muted">
        {set.releaseDate ? `Released ${formatDate(set.releaseDate)}` : 'Coming soon'} · {set.cardCount} cards
      </p>

      <div className="filters" role="search">
        <input
          type="search"
          placeholder="Search by name or number"
          aria-label="Search cards"
          value={filters.query}
          onChange={(e) => update({ query: e.target.value })}
        />
        <Select label="Type" value={filters.type} options={distinct(cards, 'type')} onChange={(type) => update({ type })} />
        <Select
          label="Rarity"
          value={filters.rarity}
          options={distinct(cards, 'rarity')}
          onChange={(rarity) => update({ rarity })}
        />
        <ColorToggles options={colorsIn(cards)} selected={filters.colors} onChange={(colors) => update({ colors })} />
        <span className="muted result-count" aria-live="polite">
          {shown.length} of {cards.length}
        </span>
      </div>

      {shown.length ? (
        <ul className="card-grid">
          {shown.map((card) => (
            <li key={card.id} className="glow-on-hover">
              <a className="card-tile panel" href={href({ view: 'set', setId: set.id, cardId: card.id })}>
                <CardArt card={card} />
                <span className="card-tile-name">{card.name}</span>
                <span className="card-tile-meta">
                  #{card.number} · {card.rarity}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">No cards match those filters.</p>
      )}
    </section>
  )
}

// One toggle button per colour in the set; several can be on at once.
function ColorToggles({
  options,
  selected,
  onChange,
}: {
  options: string[]
  selected: string[]
  onChange: (colors: string[]) => void
}) {
  const toggle = (color: string) =>
    onChange(selected.includes(color) ? selected.filter((c) => c !== color) : [...selected, color])
  return (
    <div className="color-toggles" role="group" aria-label="Colour">
      {options.map((color) => (
        <button
          key={color}
          type="button"
          className="color-toggle"
          data-color={color.toLowerCase()}
          aria-pressed={selected.includes(color)}
          onClick={() => toggle(color)}
        >
          <img src={`${import.meta.env.BASE_URL}images/Colors_${color}.png`} alt="" />
          {color}
        </button>
      ))}
    </div>
  )
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Any {label.toLowerCase()}</option>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  )
}
