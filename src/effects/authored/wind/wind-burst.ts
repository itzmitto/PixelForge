import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, ward } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'wind-burst', name: 'Wind Burst', category: 'Wind', status: 'wind',
  description: "A compact center sends three pressure fronts racing just above the ground.",
  duration: 1.89, release: .40, hits: [.56], power: .98,
  weapon: 'none', particle: 'trail', style: 'onehand',
  cues: [
    [ward, .24, .48, 'source', 12, 5],
    [corona, .53, .78, 'target', 28, 10],
    [shockwave, .49, .91, 'ground', 42, 3],
  ],
})
