import { spellEffect } from '../../repertoire/effect.ts'
import { fault, pillar } from '../../repertoire/terrain.ts'
import { mist } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'combat-inferno', name: 'Inferno (Combat)', category: 'Fire', status: 'fire',
  description: "A row of broad tongues alternates with narrow white jets as coals split beneath the target.",
  duration: 3.14, release: .35, hits: [.52,.68], power: 1.32,
  weapon: 'firestaff', particle: 'ember', style: 'staff',
  cues: [
    [fault, .21, .62, 'ground', 43, 7],
    [pillar, .36, .87, 'ground', 52, 6],
    [pillar, .49, .93, 'ground', 34, 3],
    [mist, .62, .96, 'ground', 35, 13],
  ],
})
