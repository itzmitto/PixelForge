import { spellEffect } from '../../repertoire/effect.ts'
import { ward } from '../../repertoire/fields.ts'
import { beam } from '../../repertoire/projectiles.ts'
import { wings } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'holy-beam', name: 'Holy Beam', category: 'Holy', status: 'holy',
  description: "Two gold beam edges lock around a bright core while a small halo turns at the launch point.",
  duration: 2.32, release: .43, hits: [.54,.68], power: 1.08,
  weapon: 'holyhammer', particle: 'magic', style: 'staff',
  cues: [
    [ward, .24, .65, 'source', 16, 8],
    [beam, .43, .76, 'path', 13, 9],
    [wings, .53, .86, 'target', 27, 7],
  ],
})
