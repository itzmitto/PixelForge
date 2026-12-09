import { spellEffect } from '../../repertoire/effect.ts'
import { sigil, singularity } from '../../repertoire/fields.ts'
import { rift } from '../../repertoire/forms.ts'
import { fault } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'dimensional-rift', name: 'Dimensional Rift', category: 'Arcane', status: 'arcane',
  description: "A jagged split tears through a pair of runic circles and runs outward along the ground.",
  duration: 2.85, release: .45, hits: [.58,.74], power: 1.28,
  weapon: 'orb', particle: 'rune', style: 'twohand',
  cues: [
    [sigil, .24, .70, 'ground', 26, 10],
    [rift, .42, .84, 'target', 39, 14],
    [singularity, .51, .81, 'target', 22, 11],
    [fault, .63, .95, 'ground', 36, 6],
  ],
})
