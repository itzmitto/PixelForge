import { spellEffect } from '../../repertoire/effect.ts'
import { sigil } from '../../repertoire/fields.ts'
import { rift, wings } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'teleport', name: 'Teleport', category: 'Arcane', status: 'arcane',
  description: "Two thin rifts open as a dark band pulls into the caster's floor seal.",
  duration: 2.26, release: .38, hits: [], power: .52,
  weapon: 'none', particle: 'rune', style: 'blink',
  harmless: true, poster: 0.6,
  cues: [
    [sigil, .19, .44, 'self', 20, 8],
    [rift, .30, .59, 'caster', 29, 11],
    [rift, .44, .78, 'caster', 18, 7],
    [wings, .47, .87, 'caster', 27, 7],
  ],
})
