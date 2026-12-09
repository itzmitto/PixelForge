import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave, vortex, weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'combat-sandstorm', name: 'Sandstorm (Combat)', category: 'Earth', status: 'earth',
  description: "Ground-hugging grit crosses a low funnel while diagonal wind combs the cloud bank.",
  duration: 2.97, release: .29, hits: [.54,.72], power: .92,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [mist, .25, .94, 'ground', 53, 15],
    [weather, .32, .87, 'target', 40, 36],
    [vortex, .42, .79, 'ground', 31, 3],
    [shockwave, .68, .9, 'ground', 36, 2],
  ],
})
