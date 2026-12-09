import { spellEffect } from '../../repertoire/effect.ts'
import { crescent } from '../../repertoire/forms.ts'
import { ridgeline } from '../../repertoire/terrain.ts'
import { weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'frost-slash', name: 'Frost Slash', category: 'Ice', status: 'ice',
  description: "A hard silver crescent sheds chips along a shallow glacier ridge.",
  duration: 1.72, release: .39, hits: [.54], power: 1.04,
  weapon: 'frostblade', particle: 'ice', style: 'sweep',
  cues: [
    [crescent, .37, .69, 'path', 33, 4],
    [ridgeline, .51, .85, 'ground', 24, 6],
    [weather, .56, .91, 'target', 19, 14],
  ],
})
