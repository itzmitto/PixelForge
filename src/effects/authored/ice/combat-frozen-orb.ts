import { spellEffect } from '../../repertoire/effect.ts'
import { sphere } from '../../repertoire/projectiles.ts'
import { corona, mist, ward } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'combat-frozen-orb', name: 'Frozen Orb (Combat)', category: 'Ice', status: 'ice',
  description: "A rotating crystal core with a thin orbital ring cracks into a low frost cloud.",
  duration: 2.38, release: .39, hits: [.64], power: .85,
  weapon: 'froststaff', particle: 'ice', style: 'staff',
  cues: [
    [sphere, .33, .65, 'path', 16, 14],
    [ward, .25, .41, 'source', 14, 6],
    [corona, .63, .83, 'target', 23, 7],
    [mist, .64, .97, 'ground', 29, 8],
  ],
})
