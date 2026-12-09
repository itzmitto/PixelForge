import { spellEffect } from '../../repertoire/effect.ts'
import { fault, ridgeline } from '../../repertoire/terrain.ts'
import { corona, ward } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'crystal-eruption', name: 'Crystal Eruption', category: 'Earth', status: 'earth',
  description: "Faceted shoots erupt at different heights over a bright fault and floating fragments.",
  duration: 2.55, release: .40, hits: [.58,.71], power: 1.24,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [fault, .30, .79, 'ground', 35, 8],
    [ridgeline, .41, .82, 'ground', 47, 7],
    [ward, .57, .79, 'target', 20, 5],
    [corona, .69, .94, 'target', 23, 11],
  ],
})
