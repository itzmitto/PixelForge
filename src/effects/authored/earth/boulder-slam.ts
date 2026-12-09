import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, sigil } from '../../repertoire/fields.ts'
import { meteor } from '../../repertoire/projectiles.ts'
import { fault } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'boulder-slam', name: 'Boulder Slam', category: 'Earth', status: 'earth',
  description: "A blunt rock drops through its own ground mark and drives a thick shock front sideways.",
  duration: 2.37, release: .42, hits: [.64], power: 1.43,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [sigil, .22, .62, 'ground', 25, 5],
    [meteor, .42, .64, 'sky', 23, 6],
    [shockwave, .64, .94, 'ground', 46, 2],
    [fault, .63, .91, 'ground', 37, 5],
  ],
})
