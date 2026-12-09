import { spellEffect } from '../../repertoire/effect.ts'
import { sigil, ward } from '../../repertoire/fields.ts'
import { wings } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'holy-shield', name: 'Holy Shield', category: 'Holy', status: 'holy',
  description: "A many-sided gold shield opens in front of the caster as two feather ornaments rise behind it.",
  duration: 2.32, release: .37, hits: [], power: .42,
  weapon: 'shield', particle: 'magic', style: 'ward',
  harmless: true, poster: 0.6,
  cues: [
    [ward, .36, .84, 'caster', 29, 8],
    [ward, .43, .82, 'caster', 21, 6],
    [wings, .46, .88, 'caster', 27, 7],
    [sigil, .24, .87, 'self', 24, 8],
  ],
})
