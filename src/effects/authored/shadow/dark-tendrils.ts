import { spellEffect } from '../../repertoire/effect.ts'
import { sigil } from '../../repertoire/fields.ts'
import { rift, vinesOfShade } from '../../repertoire/forms.ts'
import { vines } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'dark-tendrils', name: 'Dark Tendrils', category: 'Shadow', status: 'shadow',
  description: "Long uneven fingers unfold from below and briefly knit into a broad lattice.",
  duration: 2.66, release: .35, hits: [.56,.72], power: 1.14,
  weapon: 'necrostaff', particle: 'ash', style: 'staff',
  cues: [
    [sigil, .18, .56, 'ground', 27, 8],
    [vinesOfShade, .35, .83, 'ground', 39, 7],
    [vines, .45, .88, 'ground', 27, 6],
    [rift, .68, .92, 'target', 14, 8],
  ],
})
