import { useEffect, useState } from 'react'
import { loadCatalogue } from './catalogue/load'
import type { Catalogue } from './catalogue/types'
import { CardDetail } from './components/CardDetail'
import { SetList } from './components/SetList'
import { SetView } from './components/SetView'
import { formatDate } from './format'
import { href, useRoute } from './route'

const REPO_URL = 'https://github.com/0x008080/Cyberpunk-Set-Browser'
// TODO: replace with the portfolio's URL once it's deployed.
const PORTFOLIO_URL = '#'

function App() {
  const route = useRoute()
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadCatalogue()
      .then(setCatalogue)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Couldn’t load the catalogue.'))
  }, [])

  return (
    <>
      <header className="site-header">
        <a className="brand" href={href({ view: 'sets' })}>
          <img
            className="brand-logo"
            src={`${import.meta.env.BASE_URL}images/Logo_Cyberpunk_TCG_Logo_Full_Yellow.png`}
            alt="Cyberpunk TCG"
          />
          <span className="brand-tag">Every retail set &amp; expansion</span>
        </a>
        <nav className="header-links">
          <a className="header-link" href={PORTFOLIO_URL}>
            Beyond Bytecode
          </a>
          <a className="header-link" href={REPO_URL} target="_blank" rel="noreferrer">
            Source on GitHub
          </a>
        </nav>
      </header>

      <main>
        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : !catalogue ? (
          <p className="muted">Loading catalogue…</p>
        ) : (
          <Page catalogue={catalogue} route={route} />
        )}
      </main>

      <footer className="site-footer">
        <p>Unofficial fan project, not affiliated with the game’s publisher.</p>
        {catalogue && <p>Card data updated {formatDate(catalogue.generatedAt.slice(0, 10))}.</p>}
      </footer>
    </>
  )
}

function Page({ catalogue, route }: { catalogue: Catalogue; route: ReturnType<typeof useRoute> }) {
  if (route.view === 'sets') return <SetList expansions={catalogue.expansions} />

  const set = catalogue.expansions.find((s) => s.id === route.setId)
  if (!set) return <NotFound what="set" />
  const cards = catalogue.cards.filter((c) => c.expansionId === set.id)
  const card = route.cardId ? cards.find((c) => c.id === route.cardId) : undefined

  return (
    <>
      {/* key: fresh filters per set */}
      <SetView key={set.id} set={set} cards={cards} />
      {card && (
        <CardDetail
          key={card.id}
          card={card}
          set={set}
          onClose={() => (window.location.hash = href({ view: 'set', setId: set.id }))}
        />
      )}
    </>
  )
}

function NotFound({ what }: { what: string }) {
  return (
    <section>
      <h1 className="page-title">No such {what}</h1>
      <a href={href({ view: 'sets' })}>← Back to all sets</a>
    </section>
  )
}

export default App
