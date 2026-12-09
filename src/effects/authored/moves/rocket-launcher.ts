import { spellEffect } from '../../repertoire/effect.ts'
import { comet } from '../../repertoire/projectiles.ts'
import { corona, mist, shockwave } from '../../repertoire/fields.ts'
import { fault } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'rocket-launcher', name: 'Comet Launch', category: 'Moves', status: 'fire',
  description: "The knight kneels around a heavy launcher before recoil and a long glowing flight.",
  duration: 3.18, release: 0.39, hits: [0.69], power: 1.67,
  weapon: 'launcher', particle: 'flame', style: 'recoil',
  cues: [
    [comet, .39, .69, 'path', 12, 22],
    [mist, .40, .70, 'self', 19, 9],
    [corona, .68, .92, 'target', 32, 13],
    [shockwave, .69, .95, 'ground', 41, 3],
    [fault, .69, .96, 'ground', 37, 6],
  ],
})
