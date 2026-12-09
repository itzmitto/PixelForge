import { spellEffect } from '../../repertoire/effect.ts'
import { crescent } from '../../repertoire/forms.ts'
import { mist, shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'spear-sweep', name: 'Low Spear Sweep', category: 'Melee', status: 'wind',
  description: "A shallow polearm arc sweeps along the ground and scatters grit.",
  duration: 1.58, release: 0.42, hits: [0.61], power: 1.14,
  weapon: 'spear', particle: 'dust', style: 'sweep',
  cues: [
    [crescent, .43, .73, 'path', 37, 3],
    [shockwave, .60, .92, 'ground', 34, 3],
    [mist, .57, .94, 'ground', 27, 9],
  ],
})
