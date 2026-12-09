import { spellEffect } from '../../repertoire/effect.ts'
import { bolt, cascade } from '../../repertoire/forms.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'combat-chain-lightning', name: 'Chain Lightning (Combat)', category: 'Lightning', status: 'lightning',
  description: "One charge jumps from the casting hand and breaks into staggered branches at the target.",
  duration: 2.18, release: .39, hits: [.50,.62,.75], power: .93,
  weapon: 'lightningstaff', particle: 'arc', style: 'staff',
  cues: [
    [bolt, .39, .57, 'path', 15, 13],
    [cascade, .48, .87, 'target', 35, 4],
    [corona, .49, .64, 'target', 24, 7],
    [corona, .73, .91, 'target', 17, 10],
  ],
})
