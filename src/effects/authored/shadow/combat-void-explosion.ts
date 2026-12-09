import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, singularity } from '../../repertoire/fields.ts'
import { rift } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'combat-void-explosion', name: 'Void Explosion (Combat)', category: 'Shadow', status: 'shadow',
  description: "An accretion disk folds into a thin crack that blows apart as a purple fan.",
  duration: 2.35, release: .40, hits: [.61], power: 1.33,
  weapon: 'necrostaff', particle: 'ash', style: 'staff',
  cues: [
    [singularity, .36, .65, 'target', 24, 12],
    [rift, .48, .69, 'target', 28, 9],
    [corona, .60, .88, 'target', 37, 13],
    [shockwave, .63, .94, 'ground', 44, 3],
  ],
})
