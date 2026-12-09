import { spellEffect } from '../../repertoire/effect.ts'
import { lance } from '../../repertoire/projectiles.ts'
import { bolt } from '../../repertoire/forms.ts'
import { corona } from '../../repertoire/fields.ts'
import { fault } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'lightning-spear', name: 'Lightning Spear', category: 'Lightning', status: 'lightning',
  description: "A bright straight spear flies ahead of its forked blue wake.",
  duration: 1.93, release: .38, hits: [.58], power: 1.17,
  weapon: 'lightningstaff', particle: 'arc', style: 'staff',
  cues: [
    [lance, .38, .58, 'path', 17, 2],
    [bolt, .44, .67, 'path', 10, 14],
    [corona, .57, .82, 'target', 23, 9],
    [fault, .59, .91, 'ground', 26, 3],
  ],
})
