import { spellEffect } from '../../repertoire/effect.ts'
import { breaker, crescent } from '../../repertoire/forms.ts'
import { weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'water-slash', name: 'Water Slash', category: 'Water', status: 'water',
  description: "A thin blue edge throws a sheet of droplets ahead of a low wake.",
  duration: 1.73, release: .37, hits: [.55], power: 1.02,
  weapon: 'trident', particle: 'droplet', style: 'sweep',
  cues: [
    [crescent, .37, .67, 'path', 35, 5],
    [breaker, .47, .72, 'path', 18, 10],
    [weather, .56, .90, 'target', 23, 23],
  ],
})
