import { spellEffect } from '../../repertoire/effect.ts'
import { breaker, crescent } from '../../repertoire/forms.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'air-dash', name: 'Air Dash', category: 'Wind', status: 'wind',
  description: "A ground-skimming pressure wave follows the advancing knight and snaps into a thin impact fan.",
  duration: 1.63, release: .35, hits: [.57], power: .94,
  weapon: 'katana', particle: 'trail', style: 'rush',
  cues: [
    [breaker, .33, .61, 'path', 19, 8],
    [crescent, .41, .74, 'path', 23, 0],
    [corona, .56, .79, 'target', 20, 7],
  ],
})
