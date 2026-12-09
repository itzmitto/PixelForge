import { authored } from './authored.generated.ts'
import { legacyEffects } from './legacy-catalog.ts'
import { matchesCategory } from './taxonomy.ts'
import type { Filter } from './taxonomy.ts'
export * from './taxonomy.ts'

export const effects = [...legacyEffects,...authored]
export const featured = effects[1]

export function filterEffects(category: Filter, query = '', favorites?: ReadonlySet<string>) {
  const terms = query.toLowerCase().trim().split(/\s+/)
  return effects.filter(effect => {
    const searchText = [effect.name, effect.category, ...effect.tags, effect.description].join(' ').toLowerCase()
    return matchesCategory(effect, category) && (!favorites || favorites.has(effect.id)) && terms.every(term => searchText.includes(term))
  })
}
