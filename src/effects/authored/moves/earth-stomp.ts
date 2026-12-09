import { spellEffect } from '../../repertoire/effect.ts'
import { fault, ridgeline } from '../../repertoire/terrain.ts'
import { shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'earth-stomp', name: 'Fault Stomp', category: 'Moves', status: 'earth',
  description: "A high knee drives into the floor, sending a fault and a wide stone ridge into the target.",
  duration: 2.62, release: 0.49, hits: [0.63, 0.72], power: 1.27,
  weapon: 'none', particle: 'debris', style: 'stomp',
  cues: [
    [fault, .41, .89, 'ground', 44, 8],
    [ridgeline, .52, .88, 'ground', 44, 6],
    [shockwave, .61, .94, 'ground', 43, 2],
  ],
})
