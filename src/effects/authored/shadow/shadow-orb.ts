import { spellEffect } from '../../repertoire/effect.ts'
import { singularity } from '../../repertoire/fields.ts'
import { sphere } from '../../repertoire/projectiles.ts'
import { vinesOfShade } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'shadow-orb', name: 'Shadow Orb', category: 'Shadow', status: 'shadow',
  description: "A hollow violet core rides a dark wake and splits into a twisted floor tendril.",
  duration: 2.15, release: .36, hits: [.61], power: 1.03,
  weapon: 'necrostaff', particle: 'ash', style: 'staff',
  cues: [
    [singularity, .22, .47, 'source', 14, 9],
    [sphere, .36, .63, 'path', 14, 8],
    [vinesOfShade, .60, .91, 'ground', 26, 6],
  ],
})
