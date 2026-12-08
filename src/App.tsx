import { useEffect, useRef, useState } from 'react'
import { Download, Flame, Grid2X2, Heart, Moon, Pause, Play, Search, SlidersHorizontal, Sun, X } from 'lucide-react'
import { Feature, Gallery } from './components/Gallery.tsx'
import { Inspector } from './components/Inspector.tsx'
import { categoryIcons } from './components/icons.ts'
import { effects, elements, featured, filterEffects, matchesCategory, tags } from './effects/catalog.ts'
import type { Effect, Filter } from './effects/catalog.ts'
import { usePreferences, useReducedMotion } from './state.ts'

const filters = ['All Effects', ...elements, ...tags] as const
const counts = Object.fromEntries(filters.map(filter => [filter, effects.filter(effect => matchesCategory(effect, filter)).length]))

export function App() {
  const { theme, favorites, toggleTheme, toggleFavorite } = usePreferences()
  const reducedMotion = useReducedMotion()
  const [category, setCategory] = useState<Filter>('All Effects')
  const [query, setQuery] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null)
  const [selected, setSelected] = useState<Effect | null>(null)
  const lastEffect = useRef(featured)
  const search = useRef<HTMLInputElement>(null)
  const live = motionOverride ?? !reducedMotion
  const searching = Boolean(query.trim())
  const filtered = filterEffects(category, query, onlyFavorites ? favorites : undefined)

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault()
        search.current?.focus()
        search.current?.select()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  function chooseCategory(filter: Filter) {
    setCategory(filter)
    window.scrollTo(0, 0)
  }

  function browse(favoritesOnly = false) {
    setOnlyFavorites(favoritesOnly)
    chooseCategory('All Effects')
    setQuery('')
  }

  function openEffect(effect: Effect) {
    lastEffect.current = effect
    setSelected(effect)
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to library</a>
      <header className="site-header">
        <div className="topbar">
          <button className="brand" onClick={() => browse()} aria-label="PixelForge home">
            <span className="brand-mark"><Flame size={20} strokeWidth={2.2} /></span>
            <span>Pixel<span className="brand-accent">Forge</span></span>
          </button>
          <nav className="top-nav" aria-label="Studio">
            <button aria-current={!onlyFavorites && !selected ? 'page' : undefined} onClick={() => browse()}><Grid2X2 size={15} /><span>Effects Library</span></button>
            <button aria-haspopup="dialog" aria-current={selected ? 'page' : undefined} onClick={() => openEffect(lastEffect.current)}><SlidersHorizontal size={15} /><span>Editor</span></button>
            <button disabled title="Sprite Export is planned for a later phase" aria-label="Sprite Export, planned"><Download size={15} /><span>Sprite Export</span></button>
            <button aria-current={onlyFavorites && !selected ? 'page' : undefined} onClick={() => browse(true)}><Heart size={15} /><span>Favorites</span>{favorites.size > 0 && <small className="favorite-count mono">{favorites.size}</small>}</button>
          </nav>
          <div className="top-tools flex items-center">
            <span className="library-total mono">{effects.length}<span> effects</span></span>
            <div className="search-field">
              <Search size={16} aria-hidden="true" />
              <input ref={search} type="search" aria-label="Search effects" placeholder="Search effects…" value={query} onChange={event => { setQuery(event.target.value); window.scrollTo(0, 0) }} />
              {query ? <button className="search-clear" aria-label="Clear search" onClick={() => { setQuery(''); search.current?.focus() }}><X size={14} /></button> : <kbd>Ctrl K</kbd>}
            </div>
            <button className="icon-button theme-button" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'} onClick={toggleTheme}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
          </div>
        </div>
        <nav className="category-nav" aria-label="Effect categories">
          {filters.map(filter => {
            const Icon = categoryIcons[filter]
            return <button key={filter} className="category-button" aria-pressed={category === filter} onClick={() => chooseCategory(filter)}><Icon size={13} strokeWidth={1.8} /><span>{filter}</span><small className="mono">{counts[filter]}</small></button>
          })}
        </nav>
      </header>

      <main className="main" id="main">
        {!onlyFavorites && !searching && category === 'All Effects' && <Feature animate={live && !selected} onOpen={openEffect} />}
        <div className="library-toolbar">
          <button className="live-button mono" aria-pressed={live} onClick={() => setMotionOverride(!live)}>{live ? <Pause size={13} /> : <Play size={13} />}<span>{live ? 'Live previews' : 'Previews paused'}</span></button>
        </div>
        <Gallery category={category} title={onlyFavorites ? 'Favorites' : searching ? 'Search results' : category} shown={filtered} favorites={favorites} animate={live && !selected} onlyFavorites={onlyFavorites} search={searching} onOpen={openEffect} onFavorite={toggleFavorite} onReset={() => browse()} />
        <footer className="main-footer mono">PixelForge <span aria-hidden="true">/</span> {effects.length} procedural effects</footer>
      </main>
      {selected && <Inspector effect={selected} favorite={favorites.has(selected.id)} reducedMotion={reducedMotion} onSelect={openEffect} onClose={() => setSelected(null)} onFavorite={() => toggleFavorite(selected.id)} />}
    </>
  )
}
