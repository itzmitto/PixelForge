import { spellEffect } from '../../repertoire/effect.ts'
import { sigil } from '../../repertoire/fields.ts'
import { fault, ridgeline } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'earth-spike', name: 'Earth Spike', category: 'Earth', status: 'earth',
  description: "One broad stone wedge punches through a narrow ring of fractured gravel.",
  duration: 1.88, release: .37, hits: [.58], power: 1.15,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [sigil, .20, .53, 'ground', 16, 5],
    [ridgeline, .43, .79, 'ground', 44, 3],
    [fault, .58, .91, 'ground', 25, 5],
  ],
})
