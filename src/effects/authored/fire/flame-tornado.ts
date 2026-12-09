import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, sigil, vortex } from '../../repertoire/fields.ts'
import { pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'flame-tornado', name: 'Flame Tornado', category: 'Fire', status: 'fire',
  description: "Three helical ribbons pull embers into a leaning funnel and fling them out at the crown.",
  duration: 2.91, release: .36, hits: [.56,.75], power: .91,
  weapon: 'firestaff', particle: 'ember', style: 'staff',
  cues: [
    [sigil, .17, .43, 'ground', 22, 7],
    [vortex, .36, .86, 'ground', 39, 3],
    [pillar, .44, .81, 'ground', 29, 4],
    [shockwave, .74, .95, 'ground', 37, 2],
  ],
})
