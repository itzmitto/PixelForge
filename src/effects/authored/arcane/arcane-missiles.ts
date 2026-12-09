import { spellEffect } from '../../repertoire/effect.ts'
import { volley } from '../../repertoire/projectiles.ts'
import { corona, ward } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'arcane-missiles', name: 'Arcane Missiles', category: 'Arcane', status: 'arcane',
  description: "Three lit missiles curve into the target in a short rhythm and leave orbiting marks.",
  duration: 2.23, release: .37, hits: [.57,.66,.75], power: .91,
  weapon: 'wand', particle: 'rune', style: 'staff',
  cues: [
    [volley, .37, .75, 'path', 9, 3],
    [ward, .23, .47, 'source', 13, 6],
    [corona, .61, .88, 'target', 23, 8],
  ],
})
