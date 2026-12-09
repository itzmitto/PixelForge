import { spellEffect } from '../../repertoire/effect.ts'
import { sphere } from '../../repertoire/projectiles.ts'
import { breaker } from '../../repertoire/forms.ts'
import { weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'water-bolt', name: 'Water Bolt', category: 'Water', status: 'water',
  description: "A flat-faced droplet rolls away from the caster and breaks into short rain streaks.",
  duration: 1.80, release: .36, hits: [.62], power: .86,
  weapon: 'none', particle: 'droplet', style: 'onehand',
  cues: [
    [sphere, .36, .62, 'path', 8, 7],
    [breaker, .59, .78, 'path', 15, 9],
    [weather, .62, .88, 'target', 19, 20],
  ],
})
