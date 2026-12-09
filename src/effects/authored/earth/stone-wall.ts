import { spellEffect } from '../../repertoire/effect.ts'
import { fault, rampart } from '../../repertoire/terrain.ts'
import { mist } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'stone-wall', name: 'Stone Wall', category: 'Earth', status: 'earth',
  description: "Staggered courses of rock lock into a broad bastion under drifting dust.",
  duration: 2.50, release: .37, hits: [.58], power: 1.16,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [rampart, .38, .87, 'ground', 44, 6],
    [fault, .38, .71, 'ground', 40, 6],
    [mist, .53, .93, 'ground', 30, 11],
  ],
})
