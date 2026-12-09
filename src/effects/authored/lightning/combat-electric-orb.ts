import { spellEffect } from '../../repertoire/effect.ts'
import { corona, ward } from '../../repertoire/fields.ts'
import { sphere } from '../../repertoire/projectiles.ts'
import { bolt } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'combat-electric-orb', name: 'Electric Orb (Combat)', category: 'Lightning', status: 'lightning',
  description: "An orbiting charge changes lanes in flight and vents blue filaments on impact.",
  duration: 2.39, release: .38, hits: [.60], power: .93,
  weapon: 'lightningstaff', particle: 'arc', style: 'staff',
  cues: [
    [ward, .19, .42, 'source', 13, 7],
    [sphere, .38, .63, 'path', 13, 12],
    [bolt, .58, .73, 'sky', 13, 10],
    [corona, .59, .87, 'target', 23, 10],
  ],
})
