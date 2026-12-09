import { spellEffect } from '../../repertoire/effect.ts'
import { rampart } from '../../repertoire/terrain.ts'
import { meteor } from '../../repertoire/projectiles.ts'
import { breaker } from '../../repertoire/forms.ts'
import { shockwave, weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'avalanche', name: 'Avalanche', category: 'Ice', status: 'ice',
  description: "An ice shelf falls into a rolling crest and scatters slabs downstage.",
  duration: 3.02, release: .42, hits: [.62,.74], power: 1.47,
  weapon: 'froststaff', particle: 'ice', style: 'twohand',
  cues: [
    [rampart, .28, .59, 'ground', 36, 4],
    [meteor, .40, .62, 'sky', 16, -31],
    [breaker, .43, .76, 'path', 42, 17],
    [weather, .55, .94, 'target', 37, 40],
    [shockwave, .73, .95, 'ground', 41, 3],
  ],
})
