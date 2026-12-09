import { spellEffect } from '../../repertoire/effect.ts'
import { lance } from '../../repertoire/projectiles.ts'
import { corona, mist } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'venom-bolt', name: 'Venom Bolt', category: 'Poison', status: 'poison',
  description: "A stinging bolt with a bent trail leaves two little rings of vapor at contact.",
  duration: 1.81, release: .36, hits: [.62], power: .91,
  weapon: 'poison', particle: 'cloud', style: 'staff',
  cues: [
    [lance, .36, .62, 'path', 12, 12],
    [mist, .62, .95, 'ground', 23, 9],
    [corona, .60, .81, 'target', 19, 8],
  ],
})
