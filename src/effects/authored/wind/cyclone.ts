import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave, vortex } from '../../repertoire/fields.ts'
import { rift } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'cyclone', name: 'Cyclone', category: 'Wind', status: 'wind',
  description: "Two counter-spun swirls meet in a rising eye and send off short streamers.",
  duration: 2.58, release: .37, hits: [.54,.69], power: 1.06,
  weapon: 'none', particle: 'trail', style: 'onehand',
  cues: [
    [vortex, .36, .86, 'ground', 36, 3],
    [rift, .45, .76, 'target', 19, 9],
    [mist, .38, .95, 'ground', 25, 10],
    [shockwave, .67, .91, 'ground', 39, 3],
  ],
})
