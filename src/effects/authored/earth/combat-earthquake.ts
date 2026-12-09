import { spellEffect } from '../../repertoire/effect.ts'
import { fault, ridgeline } from '../../repertoire/terrain.ts'
import { shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'combat-earthquake', name: 'Earthquake (Combat)', category: 'Earth', status: 'earth',
  description: "Cracks break outward in three beats and dislodge a line of heavy slabs.",
  duration: 3.08, release: .36, hits: [.51,.64,.78], power: 1.34,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [fault, .32, .91, 'ground', 55, 11],
    [ridgeline, .45, .81, 'ground', 30, 9],
    [shockwave, .50, .75, 'ground', 44, 3],
    [shockwave, .69, .95, 'ground', 51, 3],
  ],
})
