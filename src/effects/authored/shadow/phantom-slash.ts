import { spellEffect } from '../../repertoire/effect.ts'
import { crescent } from '../../repertoire/forms.ts'
import { singularity } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'phantom-slash', name: 'Phantom Slash', category: 'Shadow', status: 'shadow',
  description: "Two staggered crescent trails split around a hollow impact.",
  duration: 1.86, release: .38, hits: [.53], power: 1.08,
  weapon: 'shadowdagger', particle: 'ash', style: 'sweep',
  cues: [
    [crescent, .37, .64, 'path', 30, -1],
    [crescent, .47, .74, 'path', 27, 6],
    [singularity, .54, .84, 'target', 20, 10],
  ],
})
