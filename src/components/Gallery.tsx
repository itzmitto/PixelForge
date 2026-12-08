import { Heart, Play, SearchX } from 'lucide-react'
import { descriptions, duration, effects, elements, featured } from '../effects/catalog.ts'
import type { Effect, Filter } from '../effects/catalog.ts'
import { combatStageStyle, EffectCanvas } from './EffectCanvas.tsx'
import { categoryIcons } from './icons.ts'

export function Feature({ animate, onOpen }: { animate: boolean; onOpen: (effect: Effect) => void }) {
  return (
    <section className="feature" aria-labelledby="feature-title">
      <div className="feature-copy">
        <p className="eyebrow"><span className="status-dot" /> PIXEL ART VFX STUDIO</p>
        <h1 id="feature-title">Effects <em>Library.</em></h1>
        <p className="feature-description">{descriptions['All Effects']}</p>
      </div>
      <button className="feature-stage" onClick={() => onOpen(featured)} aria-label={'Preview ' + featured.name}>
        <span className="feature-effect-copy">
          <span className="eyebrow">FEATURED SPELL</span>
          <strong>{featured.name}</strong>
          <span className="feature-action"><Play size={11} fill="currentColor" /> Open preview</span>
        </span>
        <span className="reticle" aria-hidden="true" />
        <EffectCanvas effect={featured} playing={animate} gallery />
      </button>
    </section>
  )
}

interface GalleryProps {
  category: Filter
  title: string
  shown: readonly Effect[]
  favorites: ReadonlySet<string>
  animate: boolean
  onlyFavorites: boolean
  search: boolean
  onOpen: (effect: Effect) => void
  onFavorite: (id: string) => void
  onReset: () => void
}

export function Gallery({ category, title, shown, favorites, animate, onlyFavorites, search, onOpen, onFavorite, onReset }: GalleryProps) {
  const overview = !onlyFavorites && !search && category === 'All Effects'
  const groups = overview ? elements.map(element => ({
    title: element, description: descriptions[element], effects: shown.filter(effect => effect.category === element),
  })) : [{
    title,
    description: onlyFavorites || search ? undefined : descriptions[category],
    effects: shown,
  }]

  return groups.map((group, index) => {
    const headingId = 'gallery-title-' + index
    return (
      <section className="gallery-section" key={group.title} aria-labelledby={headingId}>
        <div className="gallery-header">
          <div className="section-title"><h2 id={headingId}>{group.title}</h2><span className="count mono" aria-live={overview ? undefined : 'polite'}>{group.effects.length}</span></div>
          {group.description && <p>{group.description}</p>}
        </div>
        {group.effects.length ? (
          <div className="effect-grid" data-category={group.title} data-count={group.effects.length}>
            {group.effects.map(effect => {
              const Icon = categoryIcons[effect.category]
              const saved = favorites.has(effect.id)
              return (
                <article className="effect-card" data-span={effect.span} data-effect={effect.id} key={effect.id}>
                  <button className="card-open" aria-label={'Inspect ' + effect.name} onClick={() => onOpen(effect)}>
                    <div className="card-stage" data-combat={effect.category === 'Moves' || undefined} style={effect.category === 'Moves' ? combatStageStyle(effect) : undefined}>
                      <EffectCanvas effect={effect} characters={effect.category === 'Moves'} playing={animate} gallery />
                      <span className="preview-icon"><Play size={13} fill="currentColor" /></span>
                    </div>
                    <div className="card-info">
                      <h3>{effect.name}</h3>
                      <span className="card-tag" data-category={effect.category} title={effect.category}><Icon size={13} /><span className="sr-only">{effect.category}</span></span>
                      <span className="card-time mono" title={effect.loop ? duration(effect) + ' per loop' : undefined}>{effect.loop ? 'Loop' : duration(effect)}</span>
                    </div>
                  </button>
                  <button className="favorite-button" title={saved ? 'Remove from favorites' : 'Add to favorites'} aria-label={'Favorite ' + effect.name} aria-pressed={saved} onClick={() => onFavorite(effect.id)}><Heart size={15} fill={saved ? 'currentColor' : 'none'} /></button>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="empty">
            {onlyFavorites && !favorites.size ? <Heart size={24} /> : <SearchX size={24} />}
            <h3>{onlyFavorites && !favorites.size ? 'No favorites yet' : 'No effects found'}</h3>
            <p>{onlyFavorites && !favorites.size ? 'Save an effect using the heart on its preview.' : 'Try a different search or category.'}</p>
            <button className="secondary-button" onClick={onReset}>Browse all {effects.length} effects</button>
          </div>
        )}
      </section>
    )
  })
}
