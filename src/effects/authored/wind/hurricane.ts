import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave, vortex, weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'hurricane', name: 'Hurricane', category: 'Wind', status: 'wind',
  description: "Two wind bands rotate over slanted rain and a wide dust skirt.",
  duration: 3.10, release: .32, hits: [.54,.66,.79], power: 1.42,
  weapon: 'none', particle: 'trail', style: 'twohand',
  cues: [
    [vortex, .33, .89, 'ground', 45, 5],
    [weather, .30, .92, 'target', 45, 55],
    [mist, .37, .96, 'ground', 40, 12],
    [shockwave, .74, .95, 'ground', 48, 3],
  ],
})
