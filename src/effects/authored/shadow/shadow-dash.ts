import { spellEffect } from '../../repertoire/effect.ts'
import { crescent, rift } from '../../repertoire/forms.ts'
import { singularity } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'shadow-dash', name: 'Shadow Dash', category: 'Shadow', status: 'shadow',
  description: "A dark gap envelops the caster and a violet crescent cuts out of the other side.",
  duration: 1.79, release: .31, hits: [.53], power: 1.06,
  weapon: 'voidblade', particle: 'ash', style: 'rush',
  cues: [
    [rift, .23, .49, 'caster', 26, 8],
    [crescent, .40, .68, 'path', 31, 6],
    [singularity, .52, .79, 'target', 19, 8],
  ],
})
