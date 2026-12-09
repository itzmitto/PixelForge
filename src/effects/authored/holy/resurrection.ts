import { spellEffect } from '../../repertoire/effect.ts'
import { sigil, ward } from '../../repertoire/fields.ts'
import { pillar } from '../../repertoire/terrain.ts'
import { wings } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'resurrection', name: 'Resurrection', category: 'Holy', status: 'holy',
  description: "A halo gathers over the caster as light climbs from a broad floor seal and opens into high wings.",
  duration: 3.15, release: .42, hits: [], power: .42,
  weapon: 'none', particle: 'magic', style: 'revive',
  harmless: true, poster: 0.6,
  cues: [
    [sigil, .22, .88, 'self', 35, 12],
    [pillar, .39, .86, 'self', 56, 4],
    [wings, .48, .88, 'caster', 45, 13],
    [ward, .52, .91, 'caster', 27, 8],
  ],
})
