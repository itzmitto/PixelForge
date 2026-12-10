import { useState } from 'react'
import { Heart, SearchX } from 'lucide-react'
import { characterFavorite, characterPreviews, knights } from '../characters/knights.ts'
import type { CharacterPreview, KnightId } from '../characters/knights.ts'
import type { GalleryPreferences } from '../state.ts'
import { SpritePreview } from './SpritePreview.tsx'

interface Props {
  shown: readonly KnightId[]
  selected: KnightId
  favorites: ReadonlySet<string>
  settings: GalleryPreferences
  animate: boolean
  mode: CharacterPreview
  facing: 'left' | 'right'
  warm: (id: KnightId) => void
  select: (id: KnightId) => void
  favorite: (id: string) => void
  reset: () => void
}

export function CharacterGallery({ shown,selected,favorites,settings,animate,mode,facing,warm,select,favorite,reset }: Props) {
  const [animationNames,setAnimationNames]=useState('')
  function loadAnimationNames() {
    if (!animationNames) void import('../characters/animations/catalog.ts').then(({animations}) => {
      setAnimationNames(Object.values(animations).map(clip => clip.name).join(', '))
    },() => setAnimationNames('Open Character Studio to browse animations.'))
  }
  return <section className="gallery-section character-gallery" aria-labelledby="characters-title">
    <div className="gallery-header">
      <div className="section-title"><h1 id="characters-title">Character Gallery</h1><span className="count mono" aria-live="polite">{shown.length}</span></div>
    </div>
    {shown.length ? <div className="character-grid">
      {shown.map(id => {
        const [name,category,armor,,...weapons]=knights[id]
        const key=characterFavorite(id)
        const saved=favorites.has(key)
        return <article className="effect-card character-card" key={id} data-selected={id===selected || undefined}
          onPointerEnter={() => warm(id)} onFocus={() => warm(id)}>
          <div className="card-stage character-stage" data-facing={facing}>
            <SpritePreview path={`previews/characters/${id}`} clip={mode} settings={settings} animate={animate} />
          </div>
          <div className="character-info">
            <h2>{name}</h2>
            <p className="character-category">{category} <span aria-hidden="true">·</span> {armor} armor</p>
            <p><strong>Weapons</strong> {weapons.join(', ')}</p>
            <p><strong>Previews</strong> {Object.values(characterPreviews).join(', ')}</p>
            <details onToggle={event => { if (event.currentTarget.open) loadAnimationNames() }}>
              <summary>Editor animations</summary><p>{animationNames || 'Loading animations…'}</p>
            </details>
            <button type="button" className="secondary-button" aria-label={`Select ${name} in Combat Studio`} aria-current={id===selected || undefined}
              onClick={() => select(id)}>{id===selected ? 'Open selected character' : 'Select character'}</button>
          </div>
          <button type="button" className="favorite-button" title={saved ? 'Remove from favorites' : 'Add to favorites'}
            aria-label={`Favorite ${name}`} aria-pressed={saved} onClick={() => favorite(key)}>
            <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </article>
      })}
    </div> : <div className="empty">
      <SearchX size={24} /><h2>No characters match</h2>
      <button className="secondary-button" onClick={reset}>Clear character filters</button>
    </div>}
  </section>
}
