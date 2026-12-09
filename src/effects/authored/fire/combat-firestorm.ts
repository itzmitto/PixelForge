import { spellEffect } from '../../repertoire/effect.ts'
import { sigil } from '../../repertoire/fields.ts'
import { meteor } from '../../repertoire/projectiles.ts'
import { fault, pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'combat-firestorm', name: 'Firestorm (Combat)', category: 'Fire', status: 'fire',
  description: "Three slanted meteors pound different beats above a bed of rolling fire.",
  duration: 3.28, release: .31, hits: [.51,.62,.75], power: 1.26,
  weapon: 'firestaff', particle: 'ember', style: 'staff',
  cues: [
    [sigil, .15, .55, 'ground', 34, 10],
    [meteor, .31, .51, 'sky', 12, -23],
    [meteor, .43, .62, 'sky', 9, 35],
    [meteor, .53, .75, 'sky', 16, 15],
    [pillar, .50, .93, 'ground', 42, 5],
    [fault, .74, .96, 'ground', 39, 5],
  ],
})
