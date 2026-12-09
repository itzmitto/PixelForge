import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, vortex } from '../../repertoire/fields.ts'
import { breaker, serpent } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'water-dragon', name: 'Water Dragon', category: 'Water', status: 'water',
  description: "A long serpentine wake gathers behind a crested head that plunges into a rolling swell.",
  duration: 2.66, release: .38, hits: [.67], power: 1.25,
  weapon: 'none', particle: 'droplet', style: 'twohand',
  cues: [
    [vortex, .21, .51, 'self', 24, 2],
    [serpent, .38, .67, 'path', 18, 16],
    [breaker, .62, .82, 'path', 24, 13],
    [shockwave, .67, .94, 'ground', 38, 2],
  ],
})
