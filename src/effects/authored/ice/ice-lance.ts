import { spellEffect } from '../../repertoire/effect.ts'
import { lance, sphere } from '../../repertoire/projectiles.ts'
import { ridgeline } from '../../repertoire/terrain.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'ice-lance', name: 'Ice Lance', category: 'Ice', status: 'ice',
  description: "A narrow crystal spear leaves thin glints before lodging in a small spire.",
  duration: 1.83, release: .39, hits: [.63], power: 1.13,
  weapon: 'froststaff', particle: 'ice', style: 'staff',
  cues: [
    [sphere, .14, .40, 'source', 5, 0],
    [lance, .39, .63, 'path', 16, 3],
    [ridgeline, .63, .88, 'ground', 20, 3],
    [corona, .62, .84, 'target', 16, 6],
  ],
})
