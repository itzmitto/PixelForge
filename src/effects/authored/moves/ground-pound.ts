import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave, sigil } from '../../repertoire/fields.ts'
import { fault } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'ground-pound', name: 'Falling Fist', category: 'Moves', status: 'earth',
  description: "An unarmed jump folds into a two-handed ground strike followed by a rolling fault.",
  duration: 2.76, release: 0.49, hits: [0.53, 0.7], power: 1.62,
  weapon: 'none', particle: 'debris', style: 'pound',
  cues: [
    [sigil, .22, .51, 'ground', 27, 7],
    [fault, .52, .95, 'ground', 46, 8],
    [shockwave, .52, .92, 'ground', 48, 4],
    [mist, .53, .96, 'ground', 31, 12],
  ],
})
