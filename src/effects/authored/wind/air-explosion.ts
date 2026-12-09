import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, singularity } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'air-explosion', name: 'Air Explosion', category: 'Wind', status: 'wind',
  description: "Three sharp fans pop from a dark pressure core and leave separated wave fronts.",
  duration: 2.07, release: .40, hits: [.55], power: 1.22,
  weapon: 'none', particle: 'trail', style: 'onehand',
  cues: [
    [singularity, .28, .53, 'target', 14, 9],
    [corona, .50, .79, 'target', 37, 13],
    [shockwave, .55, .94, 'ground', 49, 4],
  ],
})
