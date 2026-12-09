import { spellEffect } from '../../repertoire/effect.ts'
import { bolt, crescent } from '../../repertoire/forms.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'thunder-slash', name: 'Thunder Slash', category: 'Lightning', status: 'lightning',
  description: "A forked blade cut opens into a cross flash before the charge jumps upward.",
  duration: 1.78, release: .41, hits: [.55], power: 1.20,
  weapon: 'thunderblade', particle: 'arc', style: 'sweep',
  cues: [
    [crescent, .40, .68, 'path', 34, 3],
    [corona, .54, .78, 'target', 26, 6],
    [bolt, .55, .72, 'sky', 12, 9],
  ],
})
