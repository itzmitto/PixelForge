import { spellEffect } from '../../repertoire/effect.ts'
import { mist, sigil } from '../../repertoire/fields.ts'
import { fault, pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'burning-ground', name: 'Burning Ground', category: 'Fire', status: 'fire',
  description: "Glowing cracks spread into two lines of stubborn flames and retreat into charcoal smoke.",
  duration: 3.36, release: .34, hits: [.49,.71], power: .78,
  weapon: 'firestaff', particle: 'ember', style: 'staff',
  cues: [
    [sigil, .16, .42, 'ground', 27, 8],
    [fault, .34, .72, 'ground', 50, 9],
    [pillar, .41, .87, 'ground', 26, 7],
    [mist, .55, .98, 'ground', 38, 12],
  ],
})
