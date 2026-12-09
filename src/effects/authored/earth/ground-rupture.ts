import { spellEffect } from '../../repertoire/effect.ts'
import { breaker } from '../../repertoire/forms.ts'
import { fault, ridgeline } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'ground-rupture', name: 'Ground Rupture', category: 'Earth', status: 'earth',
  description: "A fissure races along the floor and shears out a sharp ridge at the far end.",
  duration: 2.26, release: .37, hits: [.56], power: 1.19,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [breaker, .37, .56, 'path', 14, 8],
    [fault, .38, .83, 'ground', 54, 7],
    [ridgeline, .53, .89, 'ground', 31, 5],
  ],
})
