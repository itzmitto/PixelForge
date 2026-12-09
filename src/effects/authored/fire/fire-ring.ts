import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, sigil } from '../../repertoire/fields.ts'
import { fault, pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'fire-ring', name: 'Cinder Ring', category: 'Fire', status: 'fire',
  description: "A broad ring of fire races along the floor from a marked stance and leaves glowing coals.",
  duration: 2.52, release: 0.38, hits: [0.57], power: 1.16,
  weapon: 'none', particle: 'ember', style: 'twohand',
  cues: [
    [sigil, .2, .48, 'self', 23, 8],
    [shockwave, .38, .9, 'ground', 49, 4],
    [pillar, .50, .8, 'ground', 35, 6],
    [fault, .60, .95, 'ground', 39, 7],
  ],
})
