import { spellEffect } from '../../repertoire/effect.ts'
import { fault, rampart, ridgeline } from '../../repertoire/terrain.ts'
import { meteor } from '../../repertoire/projectiles.ts'
import { mist } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'mountain-smash', name: 'Mountain Smash', category: 'Earth', status: 'earth',
  description: "A tall crown of broken rock collapses under a falling mass and heavy dust.",
  duration: 3.05, release: .45, hits: [.67], power: 1.85,
  weapon: 'stonemaul', particle: 'debris', style: 'twohand',
  cues: [
    [rampart, .30, .66, 'ground', 49, 5],
    [ridgeline, .42, .74, 'ground', 63, 5],
    [meteor, .48, .67, 'sky', 22, -17],
    [fault, .66, .94, 'ground', 51, 9],
    [mist, .68, .97, 'ground', 40, 13],
  ],
})
