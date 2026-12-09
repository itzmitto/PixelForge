import { spellEffect } from '../../repertoire/effect.ts'
import { crescent } from '../../repertoire/forms.ts'
import { pillar } from '../../repertoire/terrain.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'flame-slash', name: 'Flame Slash', category: 'Fire', status: 'fire',
  description: "A heated blade paints a hooked edge and rips a small fire tongue off the floor.",
  duration: 1.65, release: .40, hits: [.53], power: 1.04,
  weapon: 'flameblade', particle: 'ember', style: 'sweep',
  cues: [
    [crescent, .40, .70, 'path', 32, 1],
    [pillar, .53, .86, 'ground', 26, 3],
    [corona, .52, .75, 'target', 17, 7],
  ],
})
