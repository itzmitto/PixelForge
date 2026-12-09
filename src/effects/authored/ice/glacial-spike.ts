import { spellEffect } from '../../repertoire/effect.ts'
import { fault, ridgeline } from '../../repertoire/terrain.ts'
import { mist, shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'glacial-spike', name: 'Glacial Spike', category: 'Ice', status: 'ice',
  description: "One leaning crystalline tooth erupts above shorter shards and a fault line.",
  duration: 2.22, release: .39, hits: [.56], power: 1.21,
  weapon: 'froststaff', particle: 'ice', style: 'staff',
  cues: [
    [fault, .29, .70, 'ground', 35, 5],
    [ridgeline, .40, .78, 'ground', 52, 3],
    [shockwave, .55, .88, 'ground', 27, 2],
    [mist, .62, .96, 'ground', 25, 6],
  ],
})
