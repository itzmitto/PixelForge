import { spellEffect } from '../../repertoire/effect.ts'
import { sigil, weather } from '../../repertoire/fields.ts'
import { wings } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'healing-circle', name: 'Healing Circle', category: 'Holy', status: 'holy',
  description: "Two shallow halos rotate beneath the healer and release rising gilt motes.",
  duration: 2.69, release: .37, hits: [], power: .42,
  weapon: 'none', particle: 'magic', style: 'ward',
  harmless: true, poster: 0.6,
  cues: [
    [sigil, .22, .89, 'self', 31, 11],
    [sigil, .31, .85, 'self', 20, 7],
    [wings, .40, .77, 'caster', 23, 8],
    [weather, .51, .92, 'caster', 20, 14],
  ],
})
