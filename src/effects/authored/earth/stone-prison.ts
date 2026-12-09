import { spellEffect } from '../../repertoire/effect.ts'
import { sigil } from '../../repertoire/fields.ts'
import { fault, rampart, ridgeline } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'stone-prison', name: 'Stone Prison', category: 'Earth', status: 'earth',
  description: "Two staggered walls rise around the target while jagged ridges close the gaps.",
  duration: 2.76, release: .40, hits: [.56,.71], power: 1.22,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [sigil, .18, .52, 'ground', 29, 8],
    [rampart, .40, .82, 'ground', 39, 4],
    [ridgeline, .44, .85, 'ground', 26, 7],
    [fault, .68, .92, 'ground', 33, 6],
  ],
})
