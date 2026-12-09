import { spellEffect } from '../../repertoire/effect.ts'
import { lance } from '../../repertoire/projectiles.ts'
import { wings } from '../../repertoire/forms.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'radiant-spear', name: 'Radiant Spear', category: 'Holy', status: 'holy',
  description: "A straight spear of light opens golden feather fans as it lands.",
  duration: 1.91, release: .40, hits: [.63], power: 1.13,
  weapon: 'spear', particle: 'magic', style: 'onehand',
  cues: [
    [lance, .40, .63, 'path', 19, 5],
    [wings, .61, .89, 'target', 29, 9],
    [corona, .63, .89, 'target', 23, 8],
  ],
})
