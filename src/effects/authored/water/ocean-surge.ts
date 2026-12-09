import { spellEffect } from '../../repertoire/effect.ts'
import { breaker } from '../../repertoire/forms.ts'
import { shockwave, vortex } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'ocean-surge', name: 'Ocean Surge', category: 'Water', status: 'water',
  description: "Two great wave crests race through a central undertow and collide at the target.",
  duration: 3.10, release: .38, hits: [.57,.76], power: 1.48,
  weapon: 'trident', particle: 'droplet', style: 'twohand',
  cues: [
    [breaker, .38, .60, 'path', 33, 16],
    [vortex, .41, .76, 'ground', 31, 3],
    [breaker, .49, .80, 'path', 49, 23],
    [shockwave, .73, .95, 'ground', 46, 3],
  ],
})
