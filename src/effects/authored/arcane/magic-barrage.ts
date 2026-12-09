import { spellEffect } from '../../repertoire/effect.ts'
import { volley } from '../../repertoire/projectiles.ts'
import { bolt } from '../../repertoire/forms.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'magic-barrage', name: 'Magic Barrage', category: 'Arcane', status: 'arcane',
  description: "A short volley feeds a longer delayed fan of narrow projectiles.",
  duration: 2.73, release: .32, hits: [.53,.64,.75], power: 1.07,
  weapon: 'wand', particle: 'rune', style: 'staff',
  cues: [
    [volley, .32, .62, 'path', 8, 4],
    [volley, .45, .77, 'path', 10, 5],
    [bolt, .68, .84, 'path', 11, 12],
    [corona, .69, .93, 'target', 29, 10],
  ],
})
