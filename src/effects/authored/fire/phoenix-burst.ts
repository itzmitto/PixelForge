import { spellEffect } from '../../repertoire/effect.ts'
import { serpent, wings } from '../../repertoire/forms.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'phoenix-burst', name: 'Phoenix Burst', category: 'Fire', status: 'fire',
  description: "Twin feather fans fold into a burning bird and open at contact.",
  duration: 2.78, release: .43, hits: [.60], power: 1.17,
  weapon: 'none', particle: 'ember', style: 'twohand',
  cues: [
    [wings, .22, .44, 'caster', 23, 8],
    [serpent, .43, .60, 'path', 16, 12],
    [wings, .57, .87, 'target', 44, 12],
    [corona, .60, .87, 'target', 24, 11],
  ],
})
