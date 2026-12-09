import { spellEffect } from '../../repertoire/effect.ts'
import { vortex, ward, weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'aqua-shield', name: 'Aqua Shield', category: 'Water', status: 'water',
  description: "Overlapping revolving shells gather beside the caster and leave a cascade of droplets.",
  duration: 2.33, release: .37, hits: [], power: .45,
  weapon: 'none', particle: 'droplet', style: 'ward',
  harmless: true, poster: 0.6,
  cues: [
    [ward, .34, .81, 'caster', 27, 8],
    [ward, .39, .74, 'caster', 21, 6],
    [vortex, .37, .84, 'self', 18, 3],
    [weather, .52, .92, 'caster', 24, 25],
  ],
})
