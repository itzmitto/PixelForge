import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, sigil } from '../../repertoire/fields.ts'
import { cascade } from '../../repertoire/forms.ts'
import { beam } from '../../repertoire/projectiles.ts'

export default spellEffect({
  id: 'divine-judgment', name: 'Divine Judgment', category: 'Holy', status: 'holy',
  description: "A three-beat invocation builds from two narrow downbolts into a broad final gold column.",
  duration: 3.18, release: .40, hits: [.59,.72,.83], power: 1.49,
  weapon: 'holyhammer', particle: 'magic', style: 'twohand',
  cues: [
    [sigil, .18, .83, 'ground', 37, 12],
    [cascade, .43, .74, 'target', 40, 5],
    [beam, .66, .87, 'sky', 16, 11],
    [corona, .80, .98, 'target', 33, 9],
    [shockwave, .79, .97, 'ground', 43, 3],
  ],
})
