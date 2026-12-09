import { spellEffect } from '../../repertoire/effect.ts'
import { corona, sigil } from '../../repertoire/fields.ts'
import { beam } from '../../repertoire/projectiles.ts'
import { bolt } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'combat-lightning-beam', name: 'Lightning Beam (Combat)', category: 'Lightning', status: 'lightning',
  description: "Braided filaments snap along a narrow beam with a hot, steady center.",
  duration: 2.41, release: .43, hits: [.52,.67], power: 1.17,
  weapon: 'lightningstaff', particle: 'arc', style: 'staff',
  cues: [
    [sigil, .20, .47, 'self', 18, 7],
    [beam, .43, .76, 'path', 8, 15],
    [bolt, .47, .74, 'path', 13, 17],
    [corona, .65, .90, 'target', 24, 8],
  ],
})
