import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave, sigil } from '../../repertoire/fields.ts'
import { breaker } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'combat-tidal-wave', name: 'Tidal Wave (Combat)', category: 'Water', status: 'water',
  description: "A low shelf of water rises into a breaking face with a white lip.",
  duration: 2.53, release: .39, hits: [.67], power: 1.3,
  weapon: 'none', particle: 'droplet', style: 'twohand',
  cues: [
    [sigil, .16, .43, 'self', 25, 7],
    [breaker, .39, .73, 'path', 39, 19],
    [shockwave, .67, .91, 'ground', 43, 3],
    [mist, .69, .97, 'ground', 27, 7],
  ],
})
