import { spellEffect } from '../../repertoire/effect.ts'
import { singularity } from '../../repertoire/fields.ts'
import { rift, vinesOfShade } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'dark-portal', name: 'Dark Portal', category: 'Shadow', status: 'shadow',
  description: "A rounded doorway distorts into sharp teeth as tendrils cross its lower edge.",
  duration: 2.87, release: .39, hits: [.66], power: 1.02,
  weapon: 'necrostaff', particle: 'ash', style: 'staff',
  cues: [
    [singularity, .36, .86, 'target', 32, 14],
    [rift, .44, .88, 'target', 33, 10],
    [vinesOfShade, .56, .95, 'ground', 33, 7],
  ],
})
