import { spellEffect } from '../../repertoire/effect.ts'
import { corona, ward } from '../../repertoire/fields.ts'
import { beam } from '../../repertoire/projectiles.ts'
import { rift } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'arcane-beam', name: 'Arcane Beam', category: 'Arcane', status: 'arcane',
  description: "Segmented blocks of light frame a thin white beam and a rotating focus.",
  duration: 2.31, release: .42, hits: [.54,.69], power: 1.19,
  weapon: 'wand', particle: 'rune', style: 'staff',
  cues: [
    [ward, .22, .62, 'source', 17, 7],
    [beam, .42, .78, 'path', 10, 10],
    [corona, .55, .80, 'target', 24, 9],
    [rift, .67, .94, 'target', 16, 9],
  ],
})
