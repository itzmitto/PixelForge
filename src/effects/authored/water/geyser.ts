import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave, weather } from '../../repertoire/fields.ts'
import { pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'geyser', name: 'Geyser', category: 'Water', status: 'water',
  description: "A bubbling floor mark rises into staggered jets and falls back as spray.",
  duration: 2.40, release: .36, hits: [.53,.66], power: 1.18,
  weapon: 'none', particle: 'droplet', style: 'onehand',
  cues: [
    [mist, .20, .60, 'ground', 19, 9],
    [pillar, .38, .79, 'ground', 62, 3],
    [pillar, .48, .81, 'ground', 38, 5],
    [weather, .56, .94, 'target', 27, 33],
    [shockwave, .55, .90, 'ground', 32, 3],
  ],
})
