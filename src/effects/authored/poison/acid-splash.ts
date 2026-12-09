import { spellEffect } from '../../repertoire/effect.ts'
import { comet } from '../../repertoire/projectiles.ts'
import { breaker } from '../../repertoire/forms.ts'
import { mist, weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'acid-splash', name: 'Acid Splash', category: 'Poison', status: 'poison',
  description: "A tumbling glob breaks into a broad ground splash and a few rising bubbles.",
  duration: 1.95, release: .40, hits: [.61], power: .97,
  weapon: 'poison', particle: 'cloud', style: 'staff',
  cues: [
    [comet, .40, .61, 'path', 9, 20],
    [breaker, .57, .78, 'path', 18, 12],
    [mist, .61, .96, 'ground', 26, 9],
    [weather, .60, .87, 'target', 20, 24],
  ],
})
