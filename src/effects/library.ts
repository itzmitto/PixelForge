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
export const findEntry = (id: string) => library.find(effect=>effect.id===canonicalEffectId(id))
const searchText = library.map(effect=>[effect.name,effect.category,effect.subcategory,...effect.tags,effect.description].join(' ').toLowerCase())
const loading = new Map<string,Promise<Effect>>()

export function loadEffect(entry: LibraryEntry) {
  let promise=loading.get(entry.id)
  if (!promise) {
    promise=entry.load().catch(error=>{
      loading.delete(entry.id)
      throw error
    })
    loading.set(entry.id,promise)
  }
  return promise
}

export function searchLibrary(category: Filter, query: string, favorites?: ReadonlySet<string>) {
  const terms=query.toLowerCase().trim().split(/\s+/)
  return library.filter((effect,i)=>matchesCategory(effect,category) && (!favorites||favorites.has(effect.id)) && terms.every(term=>searchText[i].includes(term)))
}
