import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave, singularity, vortex } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'whirlpool', name: 'Whirlpool', category: 'Water', status: 'water',
  description: "Tight layers of circular flow climb into a short funnel and disappear through its center.",
  duration: 2.81, release: .35, hits: [.55,.72], power: .98,
  weapon: 'none', particle: 'droplet', style: 'onehand',
  cues: [
    [singularity, .34, .81, 'ground', 31, 12],
    [shockwave, .43, .91, 'ground', 39, 2],
    [vortex, .36, .78, 'ground', 23, 4],
    [mist, .62, .95, 'ground', 27, 9],
  ],
})
