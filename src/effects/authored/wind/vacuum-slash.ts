import { spellEffect } from '../../repertoire/effect.ts'
import { crescent } from '../../repertoire/forms.ts'
import { shockwave, singularity } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'vacuum-slash', name: 'Vacuum Slash', category: 'Wind', status: 'wind',
  description: "Two opposing cuts peel away from a dark pocket and collapse into a low front.",
  duration: 1.97, release: .40, hits: [.58], power: 1.08,
  weapon: 'scythe', particle: 'trail', style: 'sweep',
  cues: [
    [crescent, .37, .67, 'path', 33, 9],
    [singularity, .44, .73, 'target', 19, 11],
    [crescent, .55, .77, 'target', 23, -6],
    [shockwave, .59, .90, 'ground', 33, 2],
  ],
})
