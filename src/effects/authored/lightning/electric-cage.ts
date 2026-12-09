import { spellEffect } from '../../repertoire/effect.ts'
import { sigil, ward } from '../../repertoire/fields.ts'
import { cascade } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'electric-cage', name: 'Electric Cage', category: 'Lightning', status: 'lightning',
  description: "Two staggered wire cages turn around a pulsing core that strikes the floor repeatedly.",
  duration: 2.85, release: .38, hits: [.58,.73], power: .92,
  weapon: 'lightningstaff', particle: 'arc', style: 'staff',
  cues: [
    [sigil, .17, .52, 'ground', 23, 7],
    [ward, .38, .86, 'target', 34, 6],
    [ward, .43, .81, 'target', 24, 5],
    [cascade, .52, .86, 'target', 33, 5],
  ],
})
