import { spellEffect } from '../../repertoire/effect.ts'
import { sphere } from '../../repertoire/projectiles.ts'
import { corona, mist, shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'toxic-explosion', name: 'Toxic Explosion', category: 'Poison', status: 'poison',
  description: "A blistering cloud opens in a broad, uneven fan and sheds small pressure rings.",
  duration: 2.30, release: .39, hits: [.58], power: 1.23,
  weapon: 'poison', particle: 'cloud', style: 'staff',
  cues: [
    [sphere, .38, .58, 'path', 12, 14],
    [corona, .57, .81, 'target', 32, 11],
    [mist, .57, .96, 'ground', 39, 13],
    [shockwave, .59, .95, 'ground', 35, 2],
  ],
})
