import type { Card } from '../catalogue/types'

// The card image, or a coloured placeholder frame until real images exist.
export function CardArt({ card, large = false }: { card: Card; large?: boolean }) {
  if (card.imageUrl) {
    return <img className="card-art" src={card.imageUrl} alt={card.name} loading="lazy" />
  }
  return (
    <div
      className={`card-art card-art-placeholder${large ? ' large' : ''}`}
      data-color={card.color?.toLowerCase()}
      aria-hidden="true"
    >
      {card.cost !== undefined && <span className="art-cost">{card.cost}</span>}
      <span className="art-name">{card.name}</span>
      <span className="art-type">{card.type}</span>
      {card.power !== undefined && <span className="art-power">{card.power}</span>}
    </div>
  )
}
