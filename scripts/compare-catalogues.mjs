// Compares a freshly fetched catalogue with the committed one, so a refresh
// shows what changed and refuses to quietly lose data.
//
// Returns { changes, problems }: changes are lines to print; problems are
// losses (a set gone, cards gone) that should stop the write unless forced.

const cards = (n) => `${n} ${n === 1 ? 'card' : 'cards'}`

function cardKey(card) {
  return `${card.expansionId}/${card.id}`
}

// Both sides go through JSON so undefined fields compare as absent.
function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function compareCatalogues(previous, next) {
  const changes = []
  const problems = []

  if (!previous) {
    changes.push('No previous catalogue to compare with; everything is new.')
    return { changes, problems }
  }

  const prevCards = new Map(previous.cards.map((c) => [cardKey(c), c]))
  const nextCards = new Map(next.cards.map((c) => [cardKey(c), c]))

  for (const prevSet of previous.expansions) {
    if (!next.expansions.some((s) => s.id === prevSet.id)) {
      problems.push(`${prevSet.name}: missing from the new catalogue (had ${cards(prevSet.cardCount)}).`)
    }
  }

  for (const set of next.expansions) {
    const prevSet = previous.expansions.find((s) => s.id === set.id)
    if (!prevSet) {
      changes.push(`${set.name}: new set, ${cards(set.cardCount)}.`)
      continue
    }

    const inSet = (map) => [...map.entries()].filter(([, c]) => c.expansionId === set.id)
    const added = inSet(nextCards).filter(([key]) => !prevCards.has(key))
    const removed = inSet(prevCards).filter(([key]) => !nextCards.has(key))
    const changed = inSet(nextCards).filter(([key, c]) => prevCards.has(key) && !same(prevCards.get(key), c))

    const notes = []
    if (added.length) notes.push(`+${cards(added.length)}`)
    if (removed.length) notes.push(`-${cards(removed.length)}`)
    if (changed.length) notes.push(`${cards(changed.length)} updated`)
    if (set.releaseDate !== prevSet.releaseDate) notes.push(`release date ${prevSet.releaseDate ?? 'none'} → ${set.releaseDate ?? 'none'}`)
    if (set.name !== prevSet.name) notes.push(`renamed from "${prevSet.name}"`)
    if (set.logo !== prevSet.logo) notes.push('logo changed')
    if (notes.length) changes.push(`${set.name}: ${notes.join(', ')}.`)

    if (removed.length) {
      const names = removed.slice(0, 5).map(([, c]) => c.name)
      const more = removed.length > names.length ? `, and ${removed.length - names.length} more` : ''
      problems.push(`${set.name}: ${cards(removed.length)} gone (${names.join(', ')}${more}).`)
    }
  }

  return { changes, problems }
}
