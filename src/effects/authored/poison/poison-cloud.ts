import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave } from '../../repertoire/fields.ts'
import { sphere } from '../../repertoire/projectiles.ts'

export default spellEffect({
  id: 'poison-cloud', name: 'Poison Cloud', category: 'Poison', status: 'poison',
  description: "A dense cloud crawls along the ground while concentric bubbles escape its upper edge.",
  duration: 2.77, release: .35, hits: [.52,.75], power: .80,
  weapon: 'poison', particle: 'cloud', style: 'staff',
  cues: [
    [mist, .35, .93, 'ground', 42, 18],
    [sphere, .35, .52, 'path', 9, 8],
    [shockwave, .54, .78, 'ground', 28, 2],
  ],
})
