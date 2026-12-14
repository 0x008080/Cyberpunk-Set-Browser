import { useEffect, useRef } from 'react'
import type { Card, Expansion } from '../catalogue/types'
import { CardArt } from './CardArt'

// Modal with one card's details. Closing it (Esc, ✕ or a click outside) calls
// onClose, which navigates back to the set.
export function CardDetail({ card, set, onClose }: { card: Card; set: Expansion; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = dialog.current
    // Guard: StrictMode runs effects twice in development. No cleanup needed,
    // since removing the dialog from the page closes it.
    if (el && !el.open) el.showModal()
  }, [])

  const rows: [string, string | number | undefined][] = [
    ['Set', `${set.name} (${set.code})`],
    ['Number', card.number],
    ['Type', card.type],
    ['Rarity', card.rarity],
    ['Colour', card.color],
    ['Cost', card.cost],
    ['Power', card.power],
    ['RAM', card.ram],
    ['Classification', card.classification],
    ['Artist', card.artist],
  ]

  return (
    <dialog
      ref={dialog}
      className="card-detail"
      aria-labelledby="card-detail-title"
      onClose={onClose}
      // A click on the dialog element itself (not its contents) is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      <div className="card-detail-body">
        <CardArt card={card} large />
        <div>
          <h2 id="card-detail-title">{card.name}</h2>
          <dl className="card-stats">
            {rows
              .filter(([, value]) => value !== undefined)
              .map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          {card.rules && <p className="card-rules">{card.rules}</p>}
          <p className="muted placeholder-note">Pricing isn’t included on the API’s free tier.</p>
        </div>
      </div>
      <button className="close-button" aria-label="Close" onClick={() => dialog.current?.close()}>
        ✕
      </button>
    </dialog>
  )
}
