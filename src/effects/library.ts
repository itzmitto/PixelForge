import { canonicalEffectId, matchesCategory } from './taxonomy.ts'
import type { Effect, EffectMetadata, Filter } from './taxonomy.ts'
import type { Point } from '../engine/pixels.ts'
import { entries } from './library.generated.ts'

export interface LibraryEntry extends Omit<EffectMetadata,'palette'> {
  fps: number
  seconds: number
  characters: boolean
  target: boolean
  origin?: Point
  subcategory: string
  paletteKeys: readonly string[]
  preview: string
  production?: string
  load: () => Promise<Effect>
}

export const library: readonly LibraryEntry[] = entries
export const featuredPreview = library[1]
export const findEntry = (id: string) => byId.get(canonicalEffectId(id))
const searchText = library.map(effect=>[effect.name,effect.category,effect.subcategory,...effect.tags,effect.description].join(' ').toLowerCase())
const byId = new Map(library.map(entry => [entry.id, entry]))
const loading = new Map<string, Promise<Effect>>()
const warm = new Map<string, Effect>()
let hits = 0, misses = 0

export function getEffect(entry: LibraryEntry) { return warm.get(entry.id) }
export function effectCacheStats() { return { hits, misses, entries: warm.size } }

export function loadEffect(entry: LibraryEntry) {
  const cached = warm.get(entry.id)
  if (cached) {
    hits++
    warm.delete(entry.id)
    warm.set(entry.id, cached)
    return Promise.resolve(cached)
  }
  const pending = loading.get(entry.id)
  if (pending) { hits++; return pending }
  misses++
  const request = entry.load().then(effect => {
    warm.set(entry.id, effect)
    if (warm.size > 48) warm.delete(warm.keys().next().value!)
    return effect
  }).finally(() => loading.delete(entry.id))
  loading.set(entry.id, request)
  return request
}

export function searchLibrary(category: Filter, query: string, favorites?: ReadonlySet<string>) {
  const terms=query.toLowerCase().trim().split(/\s+/)
  return library.filter((effect,i)=>matchesCategory(effect,category) && (!favorites||favorites.has(effect.id)) && terms.every(term=>searchText[i].includes(term)))
}
