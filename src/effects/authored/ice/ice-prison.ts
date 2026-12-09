import { spellEffect } from '../../repertoire/effect.ts'
import { corona, sigil, ward } from '../../repertoire/fields.ts'
import { fault, ridgeline } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'ice-prison', name: 'Ice Prison', category: 'Ice', status: 'ice',
  description: "A hexagonal cage lowers around its target, then a late frost crack splits its shell.",
  duration: 2.94, release: .42, hits: [.59,.76], power: 1.16,
  weapon: 'froststaff', particle: 'ice', style: 'staff',
  cues: [
    [sigil, .18, .56, 'ground', 29, 9],
    [ward, .42, .87, 'target', 32, 6],
    [ridgeline, .46, .83, 'ground', 36, 7],
    [fault, .73, .95, 'ground', 32, 4],
    [corona, .75, .89, 'target', 18, 7],
  ],
})
