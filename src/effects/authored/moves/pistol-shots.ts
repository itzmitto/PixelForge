import { spellEffect } from '../../repertoire/effect.ts'
import { lance } from '../../repertoire/projectiles.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'pistol-shots', name: 'Pulse Salvo', category: 'Moves', status: 'lightning',
  description: "Three short recoil beats launch pulses across the stage and pop at the target.",
  duration: 2.41, release: 0.38, hits: [0.47, 0.6, 0.74], power: 0.85,
  weapon: 'pulse', particle: 'spark', style: 'recoil',
  cues: [
    [lance, .38, .47, 'path', 17, 2],
    [corona, .38, .48, 'source', 10, 5],
    [lance, .53, .60, 'path', 17, 1],
    [corona, .57, .68, 'source', 10, 5],
    [lance, .67, .74, 'path', 19, 1],
    [corona, .73, .89, 'target', 19, 9],
  ],
})
