import { spellEffect } from '../../repertoire/effect.ts'
import { sphere } from '../../repertoire/projectiles.ts'
import { corona, mist } from '../../repertoire/fields.ts'
import { bolt } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'plasma-burst', name: 'Plasma Burst', category: 'Lightning', status: 'lightning',
  description: "A violet charge buckles into asymmetrical plasma jets and a forked cap.",
  duration: 2.06, release: .39, hits: [.59], power: 1.23,
  weapon: 'lightningstaff', particle: 'arc', style: 'staff',
  cues: [
    [sphere, .38, .60, 'path', 15, 13],
    [corona, .55, .83, 'target', 35, 13],
    [bolt, .58, .80, 'path', 16, 10],
    [mist, .61, .96, 'ground', 26, 7],
  ],
})
