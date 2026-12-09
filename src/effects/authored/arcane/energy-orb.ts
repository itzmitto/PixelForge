import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, ward } from '../../repertoire/fields.ts'
import { sphere } from '../../repertoire/projectiles.ts'

export default spellEffect({
  id: 'energy-orb', name: 'Energy Orb', category: 'Arcane', status: 'arcane',
  description: "A framed energy core sheds satellites and opens into a bright ring on contact.",
  duration: 2.29, release: .36, hits: [.62], power: .97,
  weapon: 'wand', particle: 'rune', style: 'staff',
  cues: [
    [ward, .18, .5, 'source', 15, 9],
    [sphere, .36, .64, 'path', 15, 14],
    [shockwave, .60, .91, 'ground', 35, 3],
    [corona, .61, .87, 'target', 22, 9],
  ],
})
