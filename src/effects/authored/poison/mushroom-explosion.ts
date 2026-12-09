import { spellEffect } from '../../repertoire/effect.ts'
import { blooms } from '../../repertoire/terrain.ts'
import { corona, mist } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'mushroom-explosion', name: 'Mushroom Explosion', category: 'Poison', status: 'poison',
  description: "A row of pale fungal caps swells and sheds clouds in staggered pulses.",
  duration: 2.57, release: .37, hits: [.57,.72], power: 1.11,
  weapon: 'poison', particle: 'cloud', style: 'staff',
  cues: [
    [blooms, .36, .84, 'ground', 38, 6],
    [mist, .56, .95, 'ground', 35, 12],
    [corona, .69, .88, 'target', 21, 8],
  ],
})
