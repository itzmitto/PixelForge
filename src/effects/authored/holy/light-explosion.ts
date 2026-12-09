import { spellEffect } from '../../repertoire/effect.ts'
import { sphere } from '../../repertoire/projectiles.ts'
import { corona, shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'light-explosion', name: 'Light Explosion', category: 'Holy', status: 'holy',
  description: "White petals fly from a sliver of light through an expanding set of rings.",
  duration: 2.08, release: .41, hits: [.58], power: 1.2,
  weapon: 'holyhammer', particle: 'magic', style: 'staff',
  cues: [
    [sphere, .40, .58, 'path', 10, 5],
    [corona, .56, .86, 'target', 42, 15],
    [shockwave, .59, .94, 'ground', 39, 3],
  ],
})
