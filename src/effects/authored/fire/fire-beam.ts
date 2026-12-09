import { spellEffect } from '../../repertoire/effect.ts'
import { beam, sphere } from '../../repertoire/projectiles.ts'
import { pillar } from '../../repertoire/terrain.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'fire-beam', name: 'Fire Beam', category: 'Fire', status: 'fire',
  description: "A heated focus snaps into a wide core with stepped edges and a molten contact flare.",
  duration: 2.46, release: .47, hits: [.55,.69], power: 1.04,
  weapon: 'firestaff', particle: 'ember', style: 'staff',
  cues: [
    [sphere, .21, .50, 'source', 11, 0],
    [beam, .47, .76, 'path', 12, 11],
    [pillar, .55, .87, 'ground', 33, 4],
    [corona, .68, .92, 'target', 22, 8],
  ],
})
