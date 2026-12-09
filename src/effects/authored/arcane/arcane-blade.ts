import { spellEffect } from '../../repertoire/effect.ts'
import { corona, ward } from '../../repertoire/fields.ts'
import { crescent, rift } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'arcane-blade', name: 'Arcane Blade', category: 'Arcane', status: 'arcane',
  description: "The crystal sword sweeps through a thin geometric gate and fans out cut fragments.",
  duration: 1.99, release: .40, hits: [.57], power: 1.13,
  weapon: 'crystal', particle: 'rune', style: 'sweep',
  cues: [
    [ward, .22, .55, 'source', 13, 5],
    [crescent, .39, .71, 'path', 32, 3],
    [rift, .55, .82, 'target', 15, 7],
    [corona, .56, .88, 'target', 21, 9],
  ],
})
