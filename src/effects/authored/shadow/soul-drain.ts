import { spellEffect } from '../../repertoire/effect.ts'
import { singularity, ward } from '../../repertoire/fields.ts'
import { drain } from '../../repertoire/projectiles.ts'
import { bolt } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'soul-drain', name: 'Soul Drain', category: 'Shadow', status: 'shadow',
  description: "Staggered wisps are pulled back from a dark halo along a forked tether.",
  duration: 2.77, release: .37, hits: [.56,.71], power: .99,
  weapon: 'necrostaff', particle: 'ash', style: 'staff',
  cues: [
    [singularity, .32, .79, 'target', 25, 10],
    [drain, .40, .80, 'path', 8, 4],
    [bolt, .46, .75, 'path', 13, 12],
    [ward, .55, .85, 'caster', 19, 7],
  ],
})
