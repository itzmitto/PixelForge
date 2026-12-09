import { spellEffect } from '../../repertoire/effect.ts'
import { wings } from '../../repertoire/forms.ts'
import { lance } from '../../repertoire/projectiles.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'angelic-burst', name: 'Angelic Burst', category: 'Holy', status: 'holy',
  description: "Tall feathered fans meet at the target and break into golden sparks.",
  duration: 2.62, release: .42, hits: [.62], power: 1.25,
  weapon: 'none', particle: 'magic', style: 'twohand',
  cues: [
    [wings, .29, .49, 'caster', 26, 8],
    [lance, .42, .62, 'path', 16, 12],
    [wings, .57, .90, 'target', 47, 13],
    [corona, .61, .88, 'target', 28, 12],
  ],
})
