import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, singularity, ward } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'eclipse', name: 'Eclipse', category: 'Shadow', status: 'shadow',
  description: "A black disk rises inside a broken halo and releases a broad violet rim.",
  duration: 3.06, release: .43, hits: [.62,.77], power: 1.32,
  weapon: 'orb', particle: 'ash', style: 'twohand',
  cues: [
    [singularity, .35, .86, 'target', 34, 15],
    [ward, .40, .85, 'target', 39, 10],
    [corona, .61, .87, 'target', 38, 18],
    [shockwave, .74, .96, 'ground', 49, 3],
  ],
})
