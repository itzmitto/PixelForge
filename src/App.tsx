import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Download, Flame, Grid2X2, Heart, Moon, Pause, Play, Search, Shield, SlidersHorizontal, Sun, X } from 'lucide-react'
import { CharacterGallery } from './components/CharacterGallery.tsx'
import { SelectField } from './components/SelectField.tsx'
import { characterCategories, characterFavorite, characterIds, characterPreviews, knights } from './characters/knights.ts'
import type { CharacterPreview, KnightId } from './characters/knights.ts'
import { standardCombat } from './engine/combat/settings.ts'
import { Feature, Gallery } from './components/Gallery.tsx'
import { PerformanceSettings } from './components/PerformanceSettings.tsx'
import { configurePreviewBudget } from './engine/playback.ts'
import { library, findEntry, featuredPreview as featured, searchLibrary } from './effects/library.ts'
import type { LibraryEntry } from './effects/library.ts'
import { categoryIcons } from './components/icons.ts'
import { elements, matchesCategory, tags } from './effects/taxonomy.ts'
import type { Filter } from './effects/taxonomy.ts'
import { performanceModes, usePreferences, useReducedMotion } from './state.ts'

import { Inspector } from './components/Inspector.tsx'
import { clearSpeculation, Intent, loadSelection, preloadEffect, warmSelection } from './engine/preload.ts'
import { selectionMilestone, startSelection } from './engine/diagnostics.ts'
import type { Effect } from './effects/catalog.ts'
import type { configureCombatEffect } from './effects/repertoire/effect.ts'

import type { CharacterSelection, StudioDraft } from './editor/project-model.ts'

const loadStudio = () => import('./editor/ProjectStudio.tsx')
const ProjectStudio = lazy(loadStudio)
const defaultCombat = findEntry('horizontal-slash') ?? featured

const filters = ['All Effects', ...elements, ...tags] as const
const counts = Object.fromEntries(filters.map(filter => [filter, library.filter(effect => matchesCategory(effect, filter)).length]))

export function App() {
  const { theme, favorites, toggleTheme, toggleFavorite, gallery, setGallery, character, setCharacter } = usePreferences()
  const reducedMotion = useReducedMotion()
  const [category, setCategory] = useState<Filter | 'Characters'>('All Effects')
  const [family,setFamily] = useState('all')
  const [armorClass,setArmorClass] = useState('all')
  const [characterSort,setCharacterSort] = useState('catalog')
  const [previewMode,setPreviewMode] = useState<CharacterPreview>('idle')
  const [facing,setFacing] = useState<'left' | 'right'>('right')
  const isCharacters = category==='Characters'
  const [query, setQuery] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [sort,setSort] = useState('catalog')
  const [selected, setSelected] = useState<LibraryEntry | null>(null)
  const lastEffect = useRef(featured)
  const generation = useRef(0)
  const selection = useRef<AbortController>(undefined)
  const selectedRef = useRef<LibraryEntry | null>(null)
  const [studio, setStudio] = useState<StudioDraft>()
  const [studioOpen,setStudioOpen] = useState(false)
  const [characterRequest,setCharacterRequest] = useState<CharacterSelection>()
  const [loaded, setLoaded] = useState<{ id: string; effect?: Effect; configure?: typeof configureCombatEffect; error?: string }>()
  const search = useRef<HTMLInputElement>(null)
  const [motionOverride,setMotionOverride] = useState(false)
  const live = gallery.animate && (!reducedMotion || motionOverride)
  const searching = Boolean(query.trim())
  const filtered = useMemo(()=>{
    if (category==='Characters') return []
    const shown=searchLibrary(category,query,onlyFavorites?favorites:undefined)
    if (sort==='name') shown.sort((a,b)=>a.name.localeCompare(b.name))
    if (sort==='duration') shown.sort((a,b)=>a.seconds-b.seconds)
    return shown
  },[category,query,onlyFavorites,favorites,sort])
  const shownCharacters = useMemo(() => {
    if (!isCharacters) return []
    const terms=query.trim().toLowerCase().split(/\s+/)
    const shown=characterIds.filter(id => {
      const [name,category,armor,,...weapons]=knights[id]
      const haystack=[name,category,armor,...weapons].join(' ').toLowerCase()
      return (family==='all' || family===category) && (armorClass==='all' || armorClass===armor) &&
        (!onlyFavorites || favorites.has(characterFavorite(id))) && terms.every(term => haystack.includes(term))
    })
    if (characterSort==='name') shown.sort((a,b) => knights[a][0].localeCompare(knights[b][0]))
    if (characterSort==='category') shown.sort((a,b) => knights[a][1].localeCompare(knights[b][1]) || knights[a][0].localeCompare(knights[b][0]))
    return shown
  },[isCharacters,query,family,armorClass,onlyFavorites,favorites,characterSort])
  useEffect(()=>configurePreviewBudget(gallery.max,performanceModes[gallery.mode].budget),[gallery.max,gallery.mode])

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

  useEffect(() => {
    clearSpeculation()
    const index = selected ? filtered.indexOf(selected) : -1
    const candidates = index >= 0 ? [filtered[index-1],filtered[index+1]] : filtered.slice(0,2)
    for (const effect of candidates) if (effect) preloadEffect(effect,Intent.related)
  },[filtered,selected])

  function chooseCategory(filter: Filter | 'Characters') {
    if (filter==='Characters' || isCharacters) { setQuery('');setOnlyFavorites(false) }
    setCategory(filter)
    window.scrollTo(0, 0)
  }

  function browse(favoritesOnly = false) {
    chooseCategory('All Effects')
    setOnlyFavorites(favoritesOnly)
    setQuery('')
  }

  function warmCharacter(id: KnightId) {
    if (document.hidden) return
    const action = lastEffect.current.target ? lastEffect.current : defaultCombat
    preloadEffect(action,Intent.focus)
    void loadStudio().then(module => module.prepareCharacter(id),() => {})
  }
  function selectCharacter(id: KnightId) {
    setCharacter(id)
    setCharacterRequest({ id,mode:previewMode,facing })
    setStudio(current => current ?? { effect:(lastEffect.current.target ? lastEffect.current : defaultCombat).id,combat:{...standardCombat,knight:id} })
    setStudioOpen(true)
  }
  function openStudio(draft?: StudioDraft) {
    if (draft) { setCharacterRequest(undefined);setStudio(draft) }
    else setStudio(current => current ?? { effect:lastEffect.current.id,combat:{...standardCombat,knight:character} })
    setStudioOpen(true)
  }

  const openEffect = useCallback((effect: LibraryEntry) => {
    const current = ++generation.current
    selection.current?.abort()
    const request = selection.current = new AbortController()
    startSelection(effect.id)
    lastEffect.current = effect
    selectedRef.current = effect
    setSelected(effect)
    const cached = warmSelection(effect)
    setLoaded(cached ? { id:effect.id,...cached } : undefined)
    void loadSelection(effect,request.signal).then(([ready,editor]) => {
      if (generation.current!==current) return
      selectionMilestone(effect.id,'prepared')
      setLoaded({ id:effect.id, effect:ready, configure:editor?.configureCombatEffect })
    },error => {
      if (generation.current===current) setLoaded({ id:effect.id, error:error instanceof Error ? error.message : 'Unable to load effect' })
    })
  },[])

  const closeEffect = useCallback(() => {
    generation.current++
    selection.current?.abort()
    selectedRef.current = null
    setSelected(null)
    setLoaded(undefined)
  },[])
  const toggleSaved = useCallback((id: string) => {
    const entry = findEntry(id)
    if (entry && !favorites.has(id)) preloadEffect(entry,Intent.focus)
    toggleFavorite(id)
  },[favorites,toggleFavorite])
  function selectAdjacent(offset: number) {
    const current = selectedRef.current
    if (!current) return
    const list = filtered.includes(current) ? filtered : library
    const next = list[(list.indexOf(current)+offset+list.length)%list.length]
    if (next) openEffect(next)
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
            <button aria-current={!isCharacters && !onlyFavorites && !selected ? 'page' : undefined} onClick={() => browse()}><Grid2X2 size={15} /><span>Effects Library</span></button>
            <button aria-current={isCharacters && !onlyFavorites ? 'page' : undefined} onClick={() => chooseCategory('Characters')}><Shield size={15} /><span>Characters</span></button>
            <button aria-haspopup="dialog" aria-current={selected ? 'page' : undefined} onClick={() => openEffect(lastEffect.current)}><SlidersHorizontal size={15} /><span>Editor</span></button>
            <button aria-haspopup="dialog" onClick={() => openEffect(lastEffect.current)}><Download size={15} /><span>Sprite Export</span></button>
            <button aria-haspopup="dialog" onClick={() => openStudio()}><SlidersHorizontal size={15} /><span>Combat Studio</span></button>
            <button aria-current={onlyFavorites && !selected ? 'page' : undefined} onClick={() => isCharacters ? setOnlyFavorites(value => !value) : browse(true)}><Heart size={15} /><span>Favorites</span>{favorites.size > 0 && <small className="favorite-count mono">{favorites.size}</small>}</button>
          </nav>
          <div className="top-tools flex items-center">
            <span className="library-total mono">{isCharacters ? characterIds.length : library.length}<span>{isCharacters ? ' characters' : ' effects'}</span></span>
            <div className="search-field">
              <Search size={16} aria-hidden="true" />
              <input ref={search} type="search" aria-label={isCharacters ? 'Search characters' : 'Search effects'} placeholder={isCharacters ? 'Search characters…' : 'Search effects…'} value={query} onChange={event => { setQuery(event.target.value); window.scrollTo(0, 0) }} />
              {query ? <button className="search-clear" aria-label="Clear search" onClick={() => { setQuery(''); search.current?.focus() }}><X size={14} /></button> : <kbd>Ctrl K</kbd>}
            </div>
            <button className="icon-button theme-button" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'} onClick={toggleTheme}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
          </div>
        </div>
        <nav className="category-nav" aria-label="Asset categories">
          <button className="category-button" aria-pressed={isCharacters} onClick={() => chooseCategory('Characters')}><Shield size={13} /><span>Characters</span><small className="mono">{characterIds.length}</small></button>
          {filters.map(filter => {
            const Icon = categoryIcons[filter]
            return <button key={filter} className="category-button" aria-pressed={category === filter} onClick={() => chooseCategory(filter)}><Icon size={13} strokeWidth={1.8} /><span>{filter}</span><small className="mono">{counts[filter]}</small></button>
          })}
        </nav>
      </header>

      <main className="main" id="main">
        {!onlyFavorites && !searching && category === 'All Effects' && <Feature settings={gallery} animate={live && !selected && !studioOpen} onOpen={openEffect} />}
        <div className="library-toolbar">
          <button className="live-button mono" aria-pressed={live} onClick={() => {setMotionOverride(!live);setGallery({...gallery,animate:!live})}}>{live ? <Pause size={13} /> : <Play size={13} />}<span>{live ? 'Live previews' : 'Previews paused'}</span></button>
          <PerformanceSettings settings={gallery} change={setGallery} sort={isCharacters ? characterSort : sort} setSort={isCharacters ? setCharacterSort : setSort} characters={isCharacters} />
        </div>
        {category==='Characters' ? <>
          <div className="character-filters">
            <SelectField name="Character category" value={family} onChange={setFamily}
              options={[[ 'all','All character categories' ],...characterCategories.map(name => [name,name] as const)]} />
            <SelectField name="Armor class" value={armorClass} onChange={setArmorClass}
              options={[[ 'all','Any armor' ],...['Light','Medium','Heavy','Ceremonial'].map(name => [name,name] as const)]} />
            <SelectField name="Preview" value={previewMode} onChange={mode => setPreviewMode(mode as CharacterPreview)} options={Object.entries(characterPreviews)} />
            <SelectField name="Direction" value={facing} onChange={value => setFacing(value as 'left' | 'right')} options={[[ 'right','Right' ],[ 'left','Left' ]]} />
            <button className="secondary-button" aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites(value => !value)}><Heart size={14} /> Favorites</button>
          </div>
          <CharacterGallery shown={shownCharacters} selected={character} favorites={favorites} settings={gallery} animate={live && !selected && !studioOpen}
            mode={previewMode} facing={facing} warm={warmCharacter} select={selectCharacter} favorite={toggleFavorite}
            reset={() => {setQuery('');setFamily('all');setArmorClass('all');setOnlyFavorites(false)}} />
        </> : <Gallery settings={gallery} category={category} title={onlyFavorites ? 'Favorites' : searching ? 'Search results' : category} shown={filtered}
          favorites={favorites} animate={live && !selected && !studioOpen} onlyFavorites={onlyFavorites} search={searching} onOpen={openEffect}
          onFavorite={toggleSaved} selected={selected?.id} onReset={() => browse()} />}
        <footer className="main-footer mono">PixelForge <span aria-hidden="true">/</span> {isCharacters ? characterIds.length+' procedural characters' : library.length+' procedural effects'}</footer>
      </main>
      {selected && <Inspector entry={selected} effect={loaded?.id===selected.id ? loaded.effect : undefined} configure={loaded?.configure} error={loaded?.error}
        favorite={favorites.has(selected.id)} character={character} reducedMotion={reducedMotion} onSelect={openEffect} onClose={closeEffect} onAdjacent={selectAdjacent} onFavorite={() => toggleSaved(selected.id)} onStudio={draft => {closeEffect();openStudio(draft)}} />}
      {studio && <Suspense fallback={studioOpen && <div className="editor-loading" role="status">Opening Combat Studio…</div>}>
        <ProjectStudio draft={studio} open={studioOpen} characterRequest={characterRequest} reducedMotion={reducedMotion} onClose={() => setStudioOpen(false)} />
      </Suspense>}
    </>
  )
}
