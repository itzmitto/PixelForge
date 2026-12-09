import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, singularity, vortex } from '../../repertoire/fields.ts'
import { bolt } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'combat-black-hole', name: 'Black Hole (Combat)', category: 'Shadow', status: 'shadow',
  description: "A dark oval pulls in thin filaments, then sends a wide flattened shock ring outwards.",
  duration: 3.11, release: .38, hits: [.55,.73], power: 1.30,
  weapon: 'orb', particle: 'ash', style: 'twohand',
  cues: [
    [singularity, .35, .87, 'target', 36, 17],
    [vortex, .38, .80, 'ground', 25, 4],
    [bolt, .45, .76, 'path', 11, 14],
    [shockwave, .72, .95, 'ground', 45, 3],
  ],
})
