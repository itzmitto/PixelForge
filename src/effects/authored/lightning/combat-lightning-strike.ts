import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, sigil } from '../../repertoire/fields.ts'
import { bolt } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'combat-lightning-strike', name: 'Lightning Strike (Combat)', category: 'Lightning', status: 'lightning',
  description: "A blue floor mark pulls down a branching strike and two fast ripple rings.",
  duration: 1.75, release: .37, hits: [.56], power: 1.28,
  weapon: 'lightningstaff', particle: 'arc', style: 'staff',
  cues: [
    [sigil, .16, .56, 'ground', 27, 7],
    [bolt, .45, .64, 'sky', 16, 12],
    [shockwave, .55, .87, 'ground', 36, 2],
    [corona, .54, .77, 'target', 19, 6],
  ],
})
