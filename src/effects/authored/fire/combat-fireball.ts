import { spellEffect } from '../../repertoire/effect.ts'
import { comet, sphere } from '../../repertoire/projectiles.ts'
import { corona, mist } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'combat-fireball', name: 'Fireball (Combat)', category: 'Fire', status: 'fire',
  description: "A compact cinder gathers in the gauntlet, arcs forward and breaks into a low bloom of sparks.",
  duration: 1.92, release: .38, hits: [.60], power: 1.05,
  weapon: 'firestaff', particle: 'ember', style: 'staff',
  cues: [
    [sphere, .18, .39, 'source', 6, 0],
    [comet, .38, .60, 'path', 9, 10],
    [corona, .59, .82, 'target', 26, 9],
    [mist, .61, .96, 'ground', 21, 9],
  ],
})
