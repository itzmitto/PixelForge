import { spellEffect } from '../../repertoire/effect.ts'
import { corona, sigil } from '../../repertoire/fields.ts'
import { vines } from '../../repertoire/terrain.ts'
import { vinesOfShade } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'vine-grasp', name: 'Vine Grasp', category: 'Nature', status: 'nature',
  description: "Separate vines climb, cross in front of the target and close on the last beat.",
  duration: 2.62, release: .37, hits: [.58,.74], power: 1.04,
  weapon: 'wand', particle: 'leaf', style: 'staff',
  cues: [
    [sigil, .22, .65, 'ground', 25, 8],
    [vines, .36, .88, 'ground', 43, 8],
    [vinesOfShade, .52, .83, 'ground', 31, 5],
    [corona, .72, .91, 'target', 22, 8],
  ],
})
