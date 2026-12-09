import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, ward } from '../../repertoire/fields.ts'
import { sphere } from '../../repertoire/projectiles.ts'

export default spellEffect({
  id: 'shatter-burst', name: 'Shatter Burst', category: 'Ice', status: 'ice',
  description: "A small crystal locks under pressure and explodes through the seams of its cage.",
  duration: 1.91, release: .34, hits: [.57], power: 1.20,
  weapon: 'froststaff', particle: 'ice', style: 'staff',
  cues: [
    [ward, .26, .57, 'target', 22, 5],
    [sphere, .34, .56, 'path', 10, 5],
    [corona, .55, .87, 'target', 34, 13],
    [shockwave, .57, .93, 'ground', 32, 2],
  ],
})
